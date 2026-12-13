"use strict";
/* ---------- utilitários ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtR = v => (v || 0).toLocaleString('pt-BR', {style:'currency', currency:'BRL'});
const fmtN = (v, d = 0) => (v || 0).toLocaleString('pt-BR', {minimumFractionDigits:d, maximumFractionDigits:d});
const uid = () => Math.random().toString(36).slice(2, 9);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ascii = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\x20-\x7E]/g, 'x');
const plural = (n, s, p) => `${n} ${n === 1 ? s : (p || s + 's')}`;

/* ---------- dados base ---------- */
const CORES = {
  'Branco TX':        {hex:'#F1F1EC', madeira:false},
  'Preto Fosco':      {hex:'#2C2C2C', madeira:false},
  'Cinza Cristal':    {hex:'#A4A9AB', madeira:false},
  'Verde Sálvia':     {hex:'#9AA88A', madeira:false},
  'Azul Petróleo':    {hex:'#3E5F6B', madeira:false},
  'Freijó':           {hex:'#B98552', madeira:true},
  'Carvalho Natural': {hex:'#C9A271', madeira:true},
  'Nogueira':         {hex:'#6E4A2F', madeira:true},
  'Off White':        {hex:'#ECE7DC', madeira:false},
  'Areia':            {hex:'#D9C8A9', madeira:false},
  'Grafite':          {hex:'#4A4E52', madeira:false},
  'Cinamomo':         {hex:'#9C6B44', madeira:true},
};
const TIPOS = {
  aereo:       {cat:'aereos', nome:'Aéreo', desc:'Armário de parede com portas', L:800, A:700, P:350, prat:1, portas:2, gav:0, topo:'inteiro', pos:'parede'},
  aereoCantoL: {cat:'aereos', kind:'cantoL', nome:'Aéreo canto em L', desc:'Canto em L com duas portas articuladas', L:900, L2:900, A:700, P:350, prat:1, portas:2, gav:0, topo:'inteiro', pos:'parede'},
  aereoCantoReto:{cat:'aereos', canto:true, nome:'Aéreo canto reto', desc:'Canto cego: uma parte fica atrás do módulo vizinho', L:1000, A:700, P:350, prat:1, portas:1, gav:0, topo:'inteiro', pos:'parede', portaCanto:400, ladoCanto:'esq', tapaVista:true},
  nichoQuadrado: {cat:'estantes', kind:'nichoDec', estilo:'ret', nome:'Nicho Decorativo Quadrado', desc:'Caixa aberta de parede, sem portas', L:300, A:300, P:150, esp:15, fundo:false, pos:'parede', elev:1400},
  nichoRet:      {cat:'estantes', kind:'nichoDec', estilo:'ret', nome:'Nicho Decorativo Retangular', desc:'Nicho retangular de parede', L:600, A:300, P:150, esp:15, fundo:false, pos:'parede', elev:1400},
  nichoKit3:     {cat:'estantes', kind:'nichoDec', estilo:'kit3', nome:'Kit 3 Nichos (1 grande + 2 quadrados)', desc:'Um retangular embaixo e dois quadrados em cima', L:500, A:250, P:100, L2:200, esp:15, fundo:false, pos:'parede', elev:1300},
  nichoKitQuad:  {cat:'estantes', kind:'nichoDec', estilo:'kitQuad', nome:'Kit 3 Nichos Quadrados', desc:'Três quadrados de tamanhos diferentes', L:300, A:300, P:120, esp:15, fundo:false, pos:'parede', elev:1300},
  nichoEscada:   {cat:'estantes', kind:'nichoDec', estilo:'escada', nome:'Kit 3 Nichos em Escada', desc:'Três retangulares desencontrados, em zigue-zague', L:600, A:220, P:200, esp:15, fundo:false, pos:'parede', elev:1200},
  nichoDivisoria:{cat:'estantes', kind:'nichoDec', estilo:'div', nome:'Nicho com Divisória', desc:'Nicho com divisória em pé e prateleira de um lado', L:700, A:350, P:200, esp:15, fundo:false, pos:'parede', elev:1300},
  nichoCasinha:  {cat:'estantes', kind:'nichoDec', estilo:'casa', nome:'Nicho Casinha', desc:'Formato de casa, com telhado a 45°', L:400, A:520, P:150, esp:15, fundo:false, pos:'parede', elev:1300},
  nichoHex:      {cat:'estantes', kind:'nichoDec', estilo:'hex', nome:'Nicho Hexagonal (Colmeia)', desc:'Seis lados iguais, cortes a 30°', L:400, A:346, P:150, esp:15, fundo:false, pos:'parede', elev:1400},
  nichoLosango:  {cat:'estantes', kind:'nichoDec', estilo:'los', nome:'Nicho Losango (Diamante)', desc:'Quadrado girado 45°, cortes a 45°', L:500, A:500, P:150, esp:15, fundo:false, pos:'parede', elev:1300},
  nichoZig:      {cat:'estantes', kind:'nichoDec', estilo:'zig', nome:'Nicho Zig', desc:'Prateleiras desencontradas em zigue-zague, com divisórias entre elas', L:770, A:750, P:150, esp:15, fundo:false, pos:'parede', elev:900, vaosZig:3},
  nichoSobrepor: {cat:'estantes', kind:'nichoDec', estilo:'ret', nome:'Nicho de Sobrepor (banheiro)', desc:'Com fundo, para parafusar na parede do box', L:400, A:280, P:100, esp:15, fundo:true, pos:'parede', elev:1200},
  aereoNicho:  {cat:'aereos', nome:'Nicho', desc:'Nicho de parede sem portas', L:600, A:350, P:300, prat:0, portas:0, gav:0, topo:'inteiro', pos:'parede', elev:1600},
  nicho3:      {cat:'aereos', nome:'Nicho de 3 lados', desc:'Duas laterais e base, sem topo e sem fundo', L:600, A:350, P:300, prat:0, portas:0, gav:0, topo:'inteiro', pos:'parede', elev:1600, aberto:'topo', fundo:false},
  microondas:  {cat:'aereos', nome:'Nicho para micro-ondas', desc:'Nicho sem fundo, para ventilar o aparelho', L:600, A:450, P:400, prat:0, portas:0, gav:0, topo:'inteiro', pos:'parede', elev:1350, fundo:false},
  roupeiro:    {cat:'roupeiros', nome:'Armário de giro', desc:'Portas de abrir, prateleiras e gavetas', L:1000, A:2200, P:550, prat:2, portas:2, gav:2, topo:'inteiro', pos:'chao'},
  armGiroCantoReto:{cat:'roupeiros', canto:true, nome:'Armário de giro canto reto', desc:'Canto cego, uma parte fica atrás do armário vizinho', L:1200, A:2200, P:550, prat:3, portas:1, gav:0, topo:'inteiro', pos:'chao', portaCanto:500, ladoCanto:'esq', tapaVista:true},
  armGiroCantoL:{cat:'roupeiros', kind:'cantoL', nome:'Armário de giro canto em L', desc:'Canto em L com duas portas articuladas', L:1000, L2:1000, A:2200, P:550, prat:3, portas:2, gav:0, topo:'inteiro', pos:'chao'},
  armCorrer:   {cat:'roupeiros', correr:'interno', nome:'Armário de correr', desc:'Portas de correr entre as laterais, com trilho em cima e embaixo', L:1800, A:2400, P:600, prat:3, portas:2, gav:0, gavInt:2, topo:'inteiro', pos:'chao'},
  armCorrerCantoReto:{cat:'roupeiros', correr:'interno', canto:true, nome:'Armário de correr canto reto', desc:'Portas de correr só na parte aparente do canto', L:2000, A:2400, P:600, prat:3, portas:2, gav:0, topo:'inteiro', pos:'chao', portaCanto:1400, ladoCanto:'esq', tapaVista:true},
  armCorrerDominus:{cat:'roupeiros', correr:'suspenso', nome:'Armário de correr suspenso Dominus', desc:'Portas suspensas por fora da caixa, presas no trilho de cima', L:1800, A:2400, P:600, prat:3, portas:2, gav:0, gavInt:2, topo:'inteiro', pos:'chao'},
  camaSolteiro:{cat:'camas', kind:'cama', nome:'Cama de solteiro', desc:'Caixa para colchão 88 × 188 com divisória central', L:920, A:350, P:1920, estrado:true, pos:'chao'},
  camaCasal:   {cat:'camas', kind:'cama', nome:'Cama de casal', desc:'Caixa para colchão 138 × 188 com divisórias em cruz', L:1420, A:350, P:1920, estrado:true, pos:'chao', casal:true},
  mesaEscritorio:{cat:'mesas', kind:'mesa', nome:'Mesa de escritório', desc:'Tampo sobre duas laterais, com painel frontal', L:1200, A:750, P:600, pos:'chao'},
  mesaL:       {cat:'mesas', kind:'mesa', nome:'Mesa em L', desc:'Tampo em L sobre laterais, com painel frontal nos dois lados', L:1500, L2:1500, A:750, P:600, pos:'chao', emL:true},
  despenseiro: {cat:'legado', nome:'Armário alto', desc:'Despenseiro ou armário de área, com portas e prateleiras', L:600, A:2100, P:550, prat:4, portas:2, gav:0, topo:'inteiro', pos:'chao'},
  balcao:      {cat:'balcoes', nome:'Balcão (sem rodapé)', desc:'Inferior com portas e prateleira, apoiado em pés', L:1200, A:720, P:550, prat:1, portas:2, gav:0, topo:'balcao', pos:'chao'},
  balcaoCantoReto:{cat:'balcoes', canto:true, nome:'Balcão canto reto (sem rodapé)', desc:'Canto cego: uma parte fica atrás do balcão vizinho', L:1000, A:720, P:550, prat:1, portas:1, gav:0, topo:'balcao', pos:'chao', portaCanto:400, ladoCanto:'esq', tapaVista:true},
  balcaoCantoL:{cat:'balcoes', kind:'cantoL', nome:'Balcão canto em L (sem rodapé)', desc:'Canto em L com duas portas articuladas', L:900, L2:900, A:720, P:550, prat:1, portas:2, gav:0, topo:'balcao', pos:'chao'},
  balcaoRod:   {cat:'balcoes', rodape:true, nome:'Balcão (com rodapé)', desc:'Inferior com portas e prateleira, sobre rodapé', L:1200, A:805, P:550, prat:1, portas:2, gav:0, topo:'balcao', pos:'chao'},
  balcaoCantoRetoRod:{cat:'balcoes', rodape:true, canto:true, nome:'Balcão canto reto (com rodapé)', desc:'Canto cego sobre rodapé', L:1000, A:805, P:550, prat:1, portas:1, gav:0, topo:'balcao', pos:'chao', portaCanto:400, ladoCanto:'esq', tapaVista:true},
  balcaoCantoLRod:{cat:'balcoes', rodape:true, kind:'cantoL', nome:'Balcão canto em L (com rodapé)', desc:'Canto em L sobre rodapé', L:900, L2:900, A:805, P:550, prat:1, portas:2, gav:0, topo:'balcao', pos:'chao'},
  balcaoGav:   {cat:'legado', nome:'Balcão com gaveta', desc:'Gaveta em cima e portas embaixo', L:800, A:720, P:550, prat:1, portas:2, gav:1, topo:'balcao', pos:'chao'},
  gaveteiro:   {cat:'gavetas', cm:true, cmC:['alinhReguaTopoG', 'filetamento', 'furacoes', 'ajustePortas', 'gavetasCorrer', 'fixacaoMesa'], cmE:['espGavG', 'espFundoGavG'], fixMode:'simples', nome:'Gaveteiro', desc:'Só gavetas com corrediça telescópica', L:500, A:720, P:550, prat:0, portas:0, gav:3, topo:'balcao', pos:'chao'},
  nicho:       {cat:'estantes', nome:'Estante / nicho', desc:'Aberto, com prateleiras', L:900, A:1800, P:350, prat:4, portas:0, gav:0, topo:'inteiro', pos:'chao'},
  painel:      {cat:'paineis', kind:'painel', estilo:'lisa', nome:'Painel/ Cabeceira Lisa', desc:'Painel liso na parede, para TV ou cabeceira', L:1800, A:900, P:18, pos:'parede', elev:300},
  painelRipaUsinada:{cat:'paineis', kind:'painel', estilo:'ripaUsinada', nome:'Painel/ Cabeceira de Ripa Usinada', desc:'Chapa inteira com frisos verticais feitos na CNC', L:1800, A:900, P:18, pos:'parede', elev:300, ripa:30},
  painelFrisosH:{cat:'paineis', kind:'painel', estilo:'frisosH', nome:'Painel/ Cabeceira c/ Frisos Horizontais', desc:'Chapa inteira com frisos horizontais feitos na CNC', L:1800, A:900, P:18, pos:'parede', elev:300, nFrisos:2},
  painelRipaLarga:{cat:'paineis', kind:'painel', estilo:'ripaLarga', nome:'Painel/ Cabeceira de Ripa Larga', desc:'Ripas largas separadas, lado a lado', L:1800, A:900, P:18, pos:'parede', elev:300, ripaLarga:200},
  cabLisa:     {cat:'paineis', kind:'painel', estilo:'lisa', nome:'Cabeceira Lisa', desc:'Cabeceira lisa apoiada no chão, atrás da cama', L:1600, A:1200, P:18, pos:'chao'},
  cabRipaUsinada:{cat:'paineis', kind:'painel', estilo:'ripaUsinada', nome:'Cabeceira de Ripa Usinada', desc:'Cabeceira no chão com frisos verticais feitos na CNC', L:1600, A:1200, P:18, pos:'chao', ripa:30},
  cabFrisosH:  {cat:'paineis', kind:'painel', estilo:'frisosH', nome:'Cabeceira c/ Frisos Horizontais', desc:'Cabeceira no chão com frisos horizontais feitos na CNC', L:1600, A:1200, P:18, pos:'chao', nFrisos:2},
  cabRipaLarga:{cat:'paineis', kind:'painel', estilo:'ripaLarga', nome:'Cabeceira de Ripa Larga', desc:'Cabeceira no chão com ripas largas separadas', L:1600, A:1200, P:18, pos:'chao', ripaLarga:200},
  torre:       {cat:'torres', kind:'torre', nome:'Torre', desc:'Torre quente: porta embaixo, nicho do forno, nicho do micro-ondas e porta em cima', L:600, A:2200, P:580, portas:1, gav:0, pos:'chao', altInf:800, altForno:600, altMicro:450, infTipo:'porta'},
  torreGeladeira:{cat:'torres', kind:'torre', geladeira:true, nome:'Torre para Geladeira', desc:'Duas laterais e nicho em cima, com vão livre para a geladeira', L:800, A:2200, P:650, portas:0, gav:0, pos:'chao', nichoSup:400},
  avPrateleira:{cat:'estrutura', kind:'avulsa', cm:true, espK:'espPrat', fitaK:'fitaPrat', cmC:['engrossamento', 'filetamento', 'furacoes', 'fixacaoPrat'], cmE:['espPratG'], fixMode:'prat', nome:'Prateleira', desc:'Prateleira solta ou de parede', L:800, A:300, fitaC:1, fitaL:0},
  avLateral:   {cat:'estrutura', kind:'avulsa', cm:true, espK:'espCaixa', fitaK:'fitaCaixa', cmC:['engrossamento', 'filetamento', 'furacoes', 'fixacaoMesa'], cmE:['espCaixaG'], fixMode:'simples', nome:'Divisória em Pé', desc:'Divisória vertical solta, para dividir um vão', L:700, A:550, fitaC:1, fitaL:0},
  avDivDeitada:{cat:'estrutura', kind:'avulsa', cm:true, espK:'espCaixa', fitaK:'fitaCaixa', cmC:['engrossamento', 'filetamento', 'furacoes', 'fixacaoMesa'], cmE:['espCaixaG'], fixMode:'simples', nome:'Divisória Deitada', desc:'Divisória horizontal fixa, para dividir um vão', L:800, A:550, fitaC:1, fitaL:0},
  avBase:      {cat:'estrutura', kind:'baseAv', cm:true, espK:'espBase', fitaK:'fitaBase', cmC:['acabRodapeBase', 'reguasInternasBase', 'reguasCimaBase', 'filetamento', 'furacoes', 'fixacaoMesa'], cmE:['espBaseG', 'espAcabTrilhosG', 'espAcabBaseG'], fixMode:'simples', nome:'Base', desc:'Base em quadro: réguas da frente e de trás com travessas', L:1200, A:100, P:550},
  avTamburato: {cat:'estrutura', kind:'tamburato', cm:true, espK:'espIntCama', fitaK:'fitaIntCama', cmC:['tipoEspTamb', 'reguasIntTamb', 'filetamento', 'furacoes'], cmE:['espExtMesaG', 'espIntCamaG'], nome:'Tamburato', desc:'Painel grosso: capas externas sobre um quadro interno', L:1200, A:600, P:60},
  avArmSimples:{cat:'estrutura', kind:'armacaoAv', cm:true, espK:'espArmacao', fitaK:'fitaArmacao', cmC:['filetamento', 'furacoes', 'maoAmigaP', 'fechamentoArm', 'fixacaoMesa'], cmE:['espArmacaoG'], fixMode:'simples', nome:'Armação Simples', desc:'Quadro de réguas deitadas, para fixar painéis', L:1200, A:800},
  avArmCaixa:  {cat:'estrutura', kind:'armacaoAv', caixa:true, cm:true, espK:'espArmacao', fitaK:'fitaArmacao', cmC:['filetamento', 'furacoes', 'maoAmigaP', 'fixacaoMesa'], cmE:['espArmacaoG'], fixMode:'simples', nome:'Armação Caixa', desc:'Quadro de réguas em pé, formando uma caixa rasa', L:1200, A:800},
  avTampo:     {cat:'legado', kind:'avulsa', nome:'Tampo', desc:'Tampo de mesa ou bancada em MDF', L:1200, A:600, fitaC:2, fitaL:2},
  avSapateira: {cat:'gavetas', cm:true, cmC:['filetamento', 'furacoes', 'constrSapateira', 'fixacaoMesa'], cmE:['espSapateiraG'], fixMode:'simples', kind:'gaveta', semFrente:true, nome:'Sapateira', desc:'Bandeja baixa com corrediça, sem frente', L:600, A:110, P:500},
  avGavSapateira:{cat:'gavetas', cm:true, cmC:['filetamento', 'furacoes', 'fundoGavS', 'fixacaoMesa'], cmE:['espGavG', 'espFundoGavG'], fixMode:'simples', kind:'gaveta', semFrente:true, nome:'Gaveta/ Sapateira', desc:'Caixa de gaveta com corrediça, sem frente', L:600, A:180, P:500},
  avGaveta:    {cat:'gavetas', cm:true, cmC:['filetamento', 'furacoes', 'fixacaoMesa'], cmE:['espFrenteGavG'], fixMode:'simples', kind:'gaveta', nome:'Frente de Gaveta de MDF', desc:'Frente lisa e caixa de gaveta para um vão existente', L:500, A:180, P:500},
  gavAluminio:{cat:'gavetas', cm:true, cmC:['filetamento', 'furacoes', 'fixacaoMesa'], cmE:['espFrenteGavG'], fixMode:'simples', kind:'gaveta', estiloFrente:'aluminio', nome:'Frente de Gaveta de Alumínio', desc:'Caixa de gaveta; a frente de alumínio é comprada pronta', L:500, A:180, P:500},
  gavProvencal:{cat:'gavetas', cm:true, cmC:['filetamento', 'furacoes', 'fixacaoMesa'], cmE:['espFrenteGavG'], fixMode:'simples', kind:'gaveta', estiloFrente:'provencal', nome:'Frente de Gaveta Provençal', desc:'Frente montada com moldura e almofada, mais a caixa', L:500, A:180, P:500},
  gavProvUsinado:{cat:'gavetas', cm:true, cmC:['filetamento', 'furacoes', 'fixacaoMesa'], cmE:['espFrenteGavG'], fixMode:'simples', kind:'gaveta', estiloFrente:'provencalUsinado', nome:'Frente de Gaveta Provençal Usinado', desc:'Frente inteira com moldura usinada na CNC, mais a caixa', L:500, A:180, P:500},
  gavVeneziana:{cat:'gavetas', cm:true, cmC:['filetamento', 'furacoes', 'fixacaoMesa'], cmE:['espFrenteGavG'], fixMode:'simples', kind:'gaveta', estiloFrente:'veneziana', nome:'Frente de Gaveta Veneziana', desc:'Frente com rasgos de ventilação usinados, mais a caixa', L:500, A:180, P:500},
  gavPalha:{cat:'gavetas', cm:true, cmC:['filetamento', 'furacoes', 'fixacaoMesa'], cmE:['espFrenteGavG'], fixMode:'simples', kind:'gaveta', estiloFrente:'palha', nome:'Frente de Gaveta Palha', desc:'Frente com janela vazada para palhinha, mais a caixa', L:500, A:180, P:500},
  gavRipaLarga:{cat:'gavetas', cm:true, cmC:['filetamento', 'furacoes', 'fixacaoMesa'], cmE:['espFrenteGavG'], fixMode:'simples', kind:'gaveta', estiloFrente:'ripaLarga', nome:'Frente de Gaveta Ripa Larga', desc:'Frente de ripas largas, mais a caixa', L:500, A:180, P:500},
  gavRipaUsinada:{cat:'gavetas', cm:true, cmC:['filetamento', 'furacoes', 'fixacaoMesa'], cmE:['espFrenteGavG'], fixMode:'simples', kind:'gaveta', estiloFrente:'ripaUsinada', nome:'Frente de Gaveta Ripa Usinada', desc:'Frente com frisos verticais usinados, mais a caixa', L:500, A:180, P:500},
  avTempero:   {cat:'gavetas', cm:true, espK:'espIntCama', fitaK:'fitaIntCama', cmC:['filetamento', 'furacoes', 'fixacaoMesa'], cmE:['espIntCamaG', 'espFundoGavG'], fixMode:'simples', kind:'tempero', nome:'Porta Tempero', desc:'Frente com estrutura de prateleiras, em corrediça', L:200, A:700, P:500},
  avTemperoInv:{cat:'gavetas', cm:true, espK:'espIntCama', fitaK:'fitaIntCama', cmC:['filetamento', 'furacoes', 'fixacaoMesa'], cmE:['espIntCamaG', 'espFundoGavG'], fixMode:'simples', kind:'tempero', invisivel:true, nome:'Porta Tempero (Invísivel)', desc:'Duas bandejas ligadas por um montante, atrás de uma porta', L:300, A:600, P:500},
  avFundo:     {cat:'gavetas', cm:true, espK:'espFundoMod', fitaK:'fitaFundoMod', cmC:['filetamento', 'furacoes'], cmE:['espFundoModG'], kind:'avulsa', nome:'Fundo', desc:'Fundo solto em MDF 6 mm', L:700, A:500, fitaC:0, fitaL:0},
  avPorta:     {cat:'portas', cm:true, espK:'espFrente', fitaK:'fitaFrente', cmC:['filetamento', 'furacoes'], cmE:['espFrenteG'], estiloFrente:'mdf', kind:'avulsa', nome:'Porta de GIRO de MDF', desc:'Porta lisa, com furação de dobradiça', L:700, A:400, fitaC:2, fitaL:2, frente:true, porta:true},
  portaGiroVeneziana:{cat:'portas', cm:true, espK:'espFrente', fitaK:'fitaFrente', cmC:['filetamento', 'furacoes'], cmE:['espFrenteG'], kind:'avulsa', frente:true, porta:true, estiloFrente:'veneziana', nome:'Porta de GIRO Veneziana', desc:'Porta com rasgos de ventilação usinados', L:700, A:400, fitaC:2, fitaL:2},
  portaGiroPalha:{cat:'portas', cm:true, espK:'espFrente', fitaK:'fitaFrente', cmC:['filetamento', 'furacoes'], cmE:['espFrenteG'], kind:'avulsa', frente:true, porta:true, estiloFrente:'palha', nome:'Porta de GIRO Palha', desc:'Porta com janela vazada para palhinha', L:700, A:400, fitaC:2, fitaL:2},
  portaGiroProvUsinado:{cat:'portas', cm:true, espK:'espFrente', fitaK:'fitaFrente', cmC:['filetamento', 'furacoes'], cmE:['espFrenteG'], kind:'avulsa', frente:true, porta:true, estiloFrente:'provencalUsinado', nome:'Porta de GIRO Provençal Usinado', desc:'Porta inteira com moldura usinada na CNC', L:700, A:400, fitaC:2, fitaL:2},
  portaGiroAluminio:{cat:'portas', cm:true, espK:'espFrente', fitaK:'fitaFrente', cmC:['filetamento', 'furacoes'], cmE:['espFrenteG'], kind:'avulsa', frente:true, porta:true, estiloFrente:'aluminio', nome:'Porta de GIRO Alumínio', desc:'Perfil de alumínio comprado pronto; conta as dobradiças', L:700, A:400, fitaC:2, fitaL:2},
  portaGiroRipaUsinada:{cat:'portas', cm:true, espK:'espFrente', fitaK:'fitaFrente', cmC:['filetamento', 'furacoes'], cmE:['espFrenteG'], kind:'avulsa', frente:true, porta:true, estiloFrente:'ripaUsinada', nome:'Porta de GIRO Ripa Usinada', desc:'Porta com frisos verticais usinados', L:700, A:400, fitaC:2, fitaL:2},
  portaGiroRipaLarga:{cat:'portas', cm:true, espK:'espFrente', fitaK:'fitaFrente', cmC:['filetamento', 'furacoes'], cmE:['espFrenteG'], kind:'avulsa', frente:true, porta:true, estiloFrente:'ripaLarga', nome:'Porta de GIRO Ripa Larga', desc:'Porta de ripas largas', L:700, A:400, fitaC:2, fitaL:2},
  portaGiroProvencal:{cat:'portas', cm:true, espK:'espFrente', fitaK:'fitaFrente', cmC:['filetamento', 'furacoes'], cmE:['espFrenteG'], kind:'avulsa', frente:true, porta:true, estiloFrente:'provencal', nome:'Porta de GIRO Provençal', desc:'Porta montada com moldura e almofada', L:700, A:400, fitaC:2, fitaL:2},
  portaBascMdf:{cat:'portas', cm:true, espK:'espFrente', fitaK:'fitaFrente', cmC:['filetamento', 'furacoes'], cmE:['espFrenteG'], kind:'avulsa', frente:true, porta:true, estiloFrente:'mdf', bascula:true, nome:'Porta BÁSCULA de MDF', desc:'Porta lisa que abre para cima', L:350, A:900, fitaC:2, fitaL:2},
  portaBascVeneziana:{cat:'portas', cm:true, espK:'espFrente', fitaK:'fitaFrente', cmC:['filetamento', 'furacoes'], cmE:['espFrenteG'], kind:'avulsa', frente:true, porta:true, estiloFrente:'veneziana', bascula:true, nome:'Porta BÁSCULA Veneziana', desc:'Báscula com rasgos de ventilação usinados', L:350, A:900, fitaC:2, fitaL:2},
  portaBascPalha:{cat:'portas', cm:true, espK:'espFrente', fitaK:'fitaFrente', cmC:['filetamento', 'furacoes'], cmE:['espFrenteG'], kind:'avulsa', frente:true, porta:true, estiloFrente:'palha', bascula:true, nome:'Porta BÁSCULA de Palha', desc:'Báscula com janela vazada para palhinha', L:350, A:900, fitaC:2, fitaL:2},
  portaBascProvUsinado:{cat:'portas', cm:true, espK:'espFrente', fitaK:'fitaFrente', cmC:['filetamento', 'furacoes'], cmE:['espFrenteG'], kind:'avulsa', frente:true, porta:true, estiloFrente:'provencalUsinado', bascula:true, nome:'Porta BÁSCULA Provençal Usinado', desc:'Báscula inteira com moldura usinada na CNC', L:350, A:900, fitaC:2, fitaL:2},
  portaBascRipaUsinada:{cat:'portas', cm:true, espK:'espFrente', fitaK:'fitaFrente', cmC:['filetamento', 'furacoes'], cmE:['espFrenteG'], kind:'avulsa', frente:true, porta:true, estiloFrente:'ripaUsinada', bascula:true, nome:'Porta BÁSCULA de Ripa Usinada', desc:'Báscula com frisos verticais usinados', L:350, A:900, fitaC:2, fitaL:2},
  portaBascRipaLarga:{cat:'portas', cm:true, espK:'espFrente', fitaK:'fitaFrente', cmC:['filetamento', 'furacoes'], cmE:['espFrenteG'], kind:'avulsa', frente:true, porta:true, estiloFrente:'ripaLarga', bascula:true, nome:'Porta BÁSCULA de Ripa Larga', desc:'Báscula de ripas largas', L:350, A:900, fitaC:2, fitaL:2},
  portaBascAluminio:{cat:'portas', cm:true, espK:'espFrente', fitaK:'fitaFrente', cmC:['filetamento', 'furacoes'], cmE:['espFrenteG'], kind:'avulsa', frente:true, porta:true, estiloFrente:'aluminio', bascula:true, nome:'Porta BÁSCULA de Alumínio', desc:'Perfil de alumínio comprado pronto; conta as dobradiças', L:350, A:900, fitaC:2, fitaL:2},
  portaBascProvencal:{cat:'portas', cm:true, espK:'espFrente', fitaK:'fitaFrente', cmC:['filetamento', 'furacoes'], cmE:['espFrenteG'], kind:'avulsa', frente:true, porta:true, estiloFrente:'provencal', bascula:true, nome:'Porta BÁSCULA Provençal', desc:'Báscula montada com moldura e almofada', L:350, A:900, fitaC:2, fitaL:2},
  portaDeslSobrepor:{cat:'portas', cm:true, espK:'espFrente', fitaK:'fitaFrente', cmC:['filetamento', 'furacoes', 'ajustePortas'], cmE:['espFrenteG'], kind:'avulsa', frente:true, correr:'sobrepor', nome:'Porta SOBREPOR Deslizante', desc:'Porta de correr por fora do vão, com kit de trilhos', L:2200, A:800, fitaC:2, fitaL:2},
  portaDeslSimples:{cat:'portas', cm:true, espK:'espFrente', fitaK:'fitaFrente', cmC:['filetamento', 'furacoes', 'ajustePortas'], cmE:['espFrenteG'], kind:'avulsa', frente:true, correr:'simples', nome:'Porta SIMPLES Deslizante', desc:'Porta de correr dentro do vão, com trilho simples', L:2200, A:800, fitaC:2, fitaL:2},
  portaDeslSuspensa:{cat:'portas', cm:true, espK:'espFrente', fitaK:'fitaFrente', cmC:['filetamento', 'furacoes', 'ajustePortas'], cmE:['espFrenteG'], kind:'avulsa', frente:true, correr:'suspensa', nome:'Porta SUSPENSA Deslizante', desc:'Porta de correr pendurada no trilho de cima', L:2200, A:800, fitaC:2, fitaL:2},
};
const CATS = [
  {id:'aereos', nome:'Aéreos', grupo:'moveis'}, {id:'roupeiros', nome:'Armários e roupeiros', grupo:'moveis'},
  {id:'balcoes', nome:'Balcões e inferiores', grupo:'moveis'}, {id:'camas', nome:'Camas', grupo:'moveis'}, {id:'mesas', nome:'Mesas', grupo:'moveis'}, {id:'estantes', nome:'Estantes e nichos', grupo:'moveis'},
  {id:'paineis', nome:'Painéis/ Cabeceiras', grupo:'moveis'}, {id:'torres', nome:'Torres', grupo:'moveis'},
  {id:'estrutura', nome:'Estrutura', grupo:'avulsas'}, {id:'gavetas', nome:'Gaveteiro/ Gavetas', grupo:'avulsas'}, {id:'portas', nome:'Portas', grupo:'avulsas'},
];
const kindDe = tipo => (TIPOS[tipo] && TIPOS[tipo].kind) || 'caixa';
const MATERIAIS_BASE = ['MDF 3mm', 'MDF 6mm', 'MDF 9mm', 'MDF 15mm', 'MDF 18mm', 'MDF 25mm', 'HDF 3mm', 'HDF 6mm'];
const FORMATOS_ETQ = {
  'a4-3x8':  {nome:'A4, 3 × 8 (70 × 37 mm)', w:70, h:37, cols:3, rows:8},
  'a4-2x7':  {nome:'A4, 2 × 7 (101,6 × 33,9 mm)', w:101.6, h:33.9, cols:2, rows:7},
  'termica': {nome:'Térmica 100 × 50 mm (uma por página)', w:100, h:50, cols:1, rows:1, termica:true},
};
const CFG_PADRAO = {
  empresa:'Corte Exato', contato:'', nomeUsuario:'',
  // estrutura
  montagem:'baseEntre', topoBalcao:'travessas', largTravessa:100, recuoPrat:20, folgaPrat:2, reguaBase:false, larguraReguas:85, recuoRodape:20, afastReguaLat:0, afastReguaFundo:0, folgaTamp:4, profReguaCorrer:85,
  // gavetas
  altGaveta:180, folgaCorredica:26, largAfastador:30, profGaveta:0, encaixeFundoGav:'pregado', denteGaveta:0,
  // fundos
  fundoPadrao:true, espFundo:3, tipoFundo:'sobreposto', canalFundo:5, folgaFundo:0.5, vaoRasgoMovel:1, vaoRasgoGaveta:1, alturaRasgoGaveta:12, recuoRasgoLat:10, recuoRasgoBase:10, recuoRasgoTopo:10,
  // portas e frentes
  folgaReguaPorta:0, folgaReguaGaveta:0, distCaneco:4.5, distMarcDob:24, descTopo:2, descBase:2, descLaterais:2, descEmbutida:2, descVaos:2, puxador:'barra', largMaxPorta:600,
  // máquina
  chapaC:2750, chapaL:1850, otimizacao:'seccionadora', kerf:4, refiloSup:10, refiloInf:10, refiloEsq:10, refiloDir:10, girar:true,
  descontoFita:'descontar', espFita:1, fresaL:6, prioridadeCorte:'misto', margemEngrossada:0, refiloOperador:'2bordas', dxfOrientacao:'vertical', dxfZero:'C',
  // estoque
  espPadrao:18, corPadrao:'Branco TX', corFrentePadrao:'Branco TX',
  // furações
  diamMarcacao:3, furoEscareado:'manter', marcCorredica:'manter', marcDobradica:'manter', furoCaneco:'manter', cavilhaGaveta:'manter', recuoDobradica:100, furoPinos:false, furoUniao:true, tipoMinifix:'tambor15', distFuroBorda:37,
  // preços
  precos:{'MDF 3mm':90, 'MDF 6mm':160, 'MDF 9mm':210, 'MDF 15mm':290, 'MDF 18mm':340, 'MDF 25mm':520, 'HDF 3mm':85, 'HDF 6mm':150},
  acrMadeirado:25, precoFita:2.5, precoDobradica:9, precoDob90:16, precoCorredica:38, precoPuxador:18, precoPitao:0.4, precoKitCorrer:180, kitModulo:25, precoPistao:22, precoCabideiro:45, taxaMarketplace:14,
  rolo:20, precificacaoCorte:'pecas', unidadeChapa:'inteiras', precoCortePeca:0, precoCorteMetro:0, precoCorteChapa:0, maoObra:80, instalacao:0, margem:20, impostos:0,
  validade:15, prazo:'25 dias úteis', pagamento:'50% de entrada e 50% na entrega',
  etq:{formato:'a4-3x8', cliente:true, ambiente:true, modulo:true, material:true, fita:true, qr:true, chapa:true}
};
// valores que o usuário já usa (print "Itens alterados")
const AJUSTES_USUARIO = {
  largAfastador:45, profGaveta:450, encaixeFundoGav:'4lados', denteGaveta:15,
  descTopo:3, descBase:3, descLaterais:3, descEmbutida:3, descVaos:3,
  dxfOrientacao:'horizontal', dxfZero:'A', descontoFita:'nao', tipoMinifix:'pino8', otimizacao:'cnc18',
  refiloSup:15, refiloInf:15, refiloEsq:15, refiloDir:15,
};
const SN = [[true, 'Sim'], [false, 'Não']];
const MFURO = [['manter', 'Manter'], ['marcar', 'Só marcação'], ['remover', 'Remover']];
const MMARC = [['manter', 'Manter'], ['remover', 'Remover']];
const SECOES = [
  {id:'estrutura', titulo:'Estrutura', campos:[
    {k:'afastRegua', r:'Afastamento da régua da base', t:'multi', resumo:'detalhes', sub:[['afastReguaLat', 'Laterais'], ['afastReguaFundo', 'Fundo']], d:'Quanto as réguas da base ficam para dentro das laterais do módulo e da traseira.'},
    {k:'largAfastador', r:'Largura do afastador para gavetas internas', t:'mm', d:'Tira fixada na lateral, por dentro, para a gaveta interna passar livre das dobradiças da porta.'},
    {k:'profGaveta', r:'Profundidade fixa padrão para gavetas (0 = automática)', t:'mm', d:'Comprimento da caixa e da corrediça. Se o módulo for raso demais, o app usa a maior corrediça que cabe.'},
    {k:'folgaTamp', r:'Folga de profundidade do tamponamento', t:'mm', d:'O tamponamento é o painel que cobre a lateral aparente do módulo. Ele fica com a profundidade do módulo, mais a espessura da frente, mais essa folga.'},
    {k:'largTravessa', r:'Largura das travessas de reforço e mão amiga', t:'mm'},
    {k:'profReguaCorrer', r:'Profundidade da régua da base do guarda-roupas (quando porta de correr)', t:'mm', d:'Fica guardado para quando houver roupeiros com porta de correr.'},
    {k:'larguraReguas', r:'Largura padrão das réguas', t:'mm', d:'Altura das réguas que formam a base (rodapé) dos módulos de chão.'},
    {k:'recuoRodape', r:'Recuo do rodapé', t:'mm', d:'Quanto a régua da frente fica para trás da frente do módulo.'},
    {k:'encaixeFundoGav', r:'Encaixe do fundo de gaveta (telescópica)', t:'seg', ops:[['pregado', 'Pregado por baixo'], ['laterais', 'Canal nas laterais'], ['4lados', 'Em todos os 4 lados']], d:'Com canal, o fundo entra em rasgos na caixa e fica maior que o vão interno pela profundidade do canal (em Fundos).'},
    {k:'denteGaveta', r:'Dente na contra-frente e posterior da gaveta', t:'mm', d:'A contra-frente e a traseira ficam mais baixas que as laterais por esse valor, para o fundo passar por baixo delas.'},
    {k:'reguaBase', r:'Módulos de chão sobre réguas (rodapé)', t:'seg', ops:[[true, 'Sim'], [false, 'Não']]},
    {k:'montagem', r:'Montagem da caixa', t:'seg', ops:[['baseEntre', 'Base e topo entre as laterais'], ['lateraisEntre', 'Laterais sobre a base']]},
    {k:'topoBalcao', r:'Topo dos balcões', t:'seg', ops:[['travessas', 'Travessas'], ['reguaEmPe', 'Régua superior em pé'], ['inteiro', 'Inteiro']]},
    {k:'recuoPrat', r:'Recuo frontal da prateleira', t:'mm'},
    {k:'folgaPrat', r:'Folga lateral da prateleira (total)', t:'mm'},
    {k:'altGaveta', r:'Altura de cada gaveta em módulos com portas', t:'mm'},
    {k:'folgaCorredica', r:'Espaço total das corrediças na gaveta', t:'mm'},
    {k:'fundoPadrao', r:'Módulos novos com fundo', t:'seg', ops:[[true, 'Com fundo'], [false, 'Sem fundo']]},
    {k:'tipoFundo', r:'Fixação do fundo', t:'seg', ops:[['sobreposto', 'Sobreposto e parafusado'], ['encaixado', 'Encaixado em rasgo']]},
  ]},
  {id:'fundos', titulo:'Fundos', campos:[
    {k:'canalFundo', r:'Profundidade do rasgo (canal) para encaixe do fundo de módulos e gavetas', t:'mm', d:'Quanto o fundo entra em cada rasgo. O fundo é cortado maior que o vão por esse valor em cada lado com rasgo.'},
    {k:'folgaFundo', r:'Folga do fundo no módulo', t:'mm', d:'Folga em cada lado entre a borda do fundo e o fim do rasgo, para o fundo entrar sem forçar.'},
    {k:'vaoRasgoMovel', r:'Vão do rasgo do fundo do móvel', t:'mm', d:'Quanto o rasgo das laterais, base e topo é mais largo que a espessura do fundo.'},
    {k:'vaoRasgoGaveta', r:'Vão do rasgo do fundo da gaveta', t:'mm', d:'Quanto o rasgo da gaveta é mais largo que a espessura do fundo.'},
    {k:'alturaRasgoGaveta', r:'Altura do rasgo do fundo na gaveta', t:'mm', d:'Distância da borda de baixo das laterais da gaveta até o começo do rasgo.'},
    {k:'recuoRasgo', r:'Distância do recuo do início do rasgo de fundo', t:'multi', resumo:'detalhes', sub:[['recuoRasgoLat', 'Laterais'], ['recuoRasgoBase', 'Base'], ['recuoRasgoTopo', 'Topo']], d:'Distância da borda traseira de cada peça até o início do rasgo do fundo.'},
  ]},
  {id:'portas', titulo:'Portas e frentes', campos:[
    {k:'descTopo', r:'Desconto das portas e frentes no topo', t:'mm', d:'Quanto a frente fica abaixo do topo da caixa, em frentes sobrepostas.'},
    {k:'descBase', r:'Desconto das portas e frentes na base', t:'mm', d:'Quanto a frente fica acima da base da caixa, em frentes sobrepostas.'},
    {k:'descLaterais', r:'Desconto das portas e frentes nas laterais', t:'mm', d:'Quanto a frente fica para dentro de cada lateral, em frentes sobrepostas.'},
    {k:'descEmbutida', r:'Desconto das laterais, base e topo para frentes embutidas', t:'mm', d:'Folga entre a frente embutida e cada lado do vão interno.'},
    {k:'descVaos', r:'Desconto entre vãos de portas e frentes', t:'mm', d:'Espaço entre duas portas vizinhas ou entre uma gaveta e outra.'},
    {k:'folgaRegua', r:'Folga do topo para régua superior em pé', t:'multi', resumo:'detalhes', sub:[['folgaReguaPorta', 'Quando a frente de cima é porta'], ['folgaReguaGaveta', 'Quando a frente de cima é gaveta']], d:'Em módulos com topo de régua em pé, a frente de cima desce esse valor a mais, além do desconto no topo.'},
    {k:'distCaneco', r:'Distância do furo da dobradiça caneco', t:'mm', d:'Distância entre a borda da porta e a borda do furo de Ø35. O centro do furo fica 17,5 mm mais para dentro.'},
    {k:'distMarcDob', r:'Distância da marcação de dobradiça', t:'seg', ops:[[0, 'Sem marcação na porta'], [22.5, 'Distância de 22,5 milímetros'], [24, 'Distância de 24 milímetros']], d:'Marcações dos parafusos da dobradiça na porta, acima e abaixo do centro do caneco, na distância escolhida.'},
    {k:'puxador', r:'Puxador', t:'seg', ops:[['barra', 'Barra'], ['cava', 'Perfil cava'], ['nenhum', 'Sem puxador']]},
    {k:'largMaxPorta', r:'Largura de porta que gera aviso', t:'mm'},
  ]},
  {id:'maquina', titulo:'Máquina', campos:[
    {k:'fresaL', r:'Espessura da fresa CNC para recortes em L', t:'mm', d:'Diâmetro da fresa usada para recortar cantos em L. Fica guardado para quando houver peças com recorte em L.'},
    {k:'prioridadeCorte', r:'Prioridade de orientação do corte', t:'seg', ops:[['misto', 'Melhor otimização (misto)'], ['comprimento', 'Primeiro no comprimento da chapa'], ['largura', 'Primeiro na largura da chapa']], d:'Vale para a seccionadora. No misto, cada corte segue a direção que deixa a sobra mais aproveitável. Nas outras opções, as faixas saem sempre na mesma direção, o que facilita para o operador.'},
    {k:'dxfOrientacao', r:'Orientação da chapa no DXF', t:'seg', ops:[['horizontal', 'Horizontal (lado maior no X)'], ['vertical', 'Vertical (lado maior no Y)']]},
    {k:'dxfZero', r:'Ponto zero da chapa no DXF', t:'seg', ops:[['A', 'Inferior esquerdo (A)'], ['B', 'Inferior direito (B)'], ['C', 'Superior esquerdo (C)'], ['D', 'Superior direito (D)']], d:'Canto da chapa que fica na coordenada 0,0 do arquivo, igual ao zero da sua máquina.'},
    {k:'descontoFita', r:'Desconto da fita de borda', t:'seg', ops:[['nao', 'Não descontar fita'], ['descontar', 'Descontar a espessura da fita']], d:'Ao descontar, a peça é cortada menor nos lados com fita, para ficar na medida final depois de colada.'},
    {k:'margemEngrossada', r:'Margem em peças engrossadas/duplas', t:'seg', ops:[[0, 'Não aumentar dimensões (mantém tamanho original, sem acréscimos)'], [5, 'Aumentar 5 mm em cada lado'], [10, 'Aumentar 10 mm em cada lado']], d:'Peças engrossadas são duas chapas coladas. Com margem, cada uma é cortada maior para ser refilada na medida depois da colagem.'},
    {k:'refiloOperador', r:'Refilo no modo operador', t:'seg', ops:[['2bordas', 'Refilar a chapa (esquadro de 2 bordas)'], ['4bordas', 'Refilar as 4 bordas'], ['nenhum', 'Não refilar']], d:'No esquadro de 2 bordas, o operador refila só a borda superior e a esquerda; a sobra fica na ponta oposta.'},
    {k:'otimizacao', r:'Tipo de otimização do corte', t:'seg', ops:[['seccionadora', 'Seccionadora em todas as chapas'], ['cnc18', 'Corte CNC nas chapas de 18 mm'], ['cnc', 'Corte CNC em todas as chapas']], d:'A seccionadora exige cortes de ponta a ponta. Na CNC as peças podem se encaixar livremente, o que costuma aproveitar melhor a chapa.'},
    {k:'refilo', r:'Refilo da chapa', t:'multi', resumo:'refilo', sub:[['refiloSup', 'Superior'], ['refiloInf', 'Inferior'], ['refiloEsq', 'Esquerdo'], ['refiloDir', 'Direito']], d:'Faixa descartada em cada borda da chapa antes de encaixar as peças. No esquadro de 2 bordas, só a superior e a esquerda são usadas.'},
    {k:'kerf', r:'Espessura da serra ou diâmetro da fresa de corte', t:'mm'},
    {k:'girar', r:'Girar peças lisas no plano de corte', t:'seg', ops:SN},
    {k:'espFita', r:'Espessura da fita de borda', t:'mm'},
  ]},
  {id:'estoque', titulo:'Estoque', campos:[
    {k:'rolo', r:'Rolo de fita', t:'mm', un:'m', d:'Comprimento do rolo de fita de borda que você compra. O orçamento arredonda a fita para rolos inteiros. Use 0 para cobrar só os metros usados.'},
    {k:'precificacaoCorte', r:'Tipo de precificação de corte', t:'seg', ops:[['pecas', 'Quantidade de peças cortadas'], ['metros', 'Metros lineares de corte'], ['chapas', 'Quantidade de chapas cortadas'], ['nenhum', 'Não cobrar corte']], d:'Como o serviço de corte entra no orçamento. O valor de cada um fica em Precificação.'},
    {k:'unidadeChapa', r:'Unidade padrão das chapas', t:'seg', ops:[['inteiras', 'Chapas inteiras'], ['m2', 'Metro quadrado (área usada)']], d:'Com chapas inteiras, o orçamento cobra cada chapa do plano de corte. Em metro quadrado, cobra só a área das peças, com 10% de perda.'},
    {k:'chapaC', r:'Comprimento da chapa', t:'mm'},
    {k:'chapaL', r:'Largura da chapa', t:'mm'},
    {k:'espPadrao', r:'Espessura padrão da chapa', t:'seg', ops:[[15, '15 mm'], [18, '18 mm']]},
    {k:'espFundo', r:'Espessura do HDF de fundo', t:'seg', ops:[[3, '3 mm'], [6, '6 mm']]},
    {k:'corPadrao', r:'Cor padrão da caixa', t:'cor'},
    {k:'corFrentePadrao', r:'Cor padrão das frentes', t:'cor'},
  ]},
  {id:'furacoes', titulo:'Furações', campos:[
    {k:'diamMarcacao', r:'Diâmetro da marcação (3-5) mm', t:'mm', min:3, max:5, d:'Diâmetro dos furos de marcação, pequenos furos rasos que só indicam onde parafusar na montagem.'},
    {k:'tipoMinifix', r:'Tipo de minifix', t:'seg', ops:[['tambor15', 'Minifix tradicional (tambor Ø15)'], ['pino8', 'Pino minifix (pressão) Ø8'], ['cavilha8', 'Cavilha Ø8'], ['confirmat', 'Parafuso confirmat Ø5']]},
    {k:'furoEscareado', r:'Fixação da frente da gaveta (escareado)', t:'seg', ops:MFURO, d:'Quatro furos escareados na contra-frente da gaveta, por onde a frente é parafusada.'},
    {k:'marcCorredica', r:'Marcação da corrediça', t:'seg', ops:MMARC, d:'Marca nas laterais do módulo a altura e a posição dos parafusos de cada corrediça.'},
    {k:'marcDobradica', r:'Marcação da dobradiça', t:'seg', ops:MMARC, d:'Marca nas laterais do módulo os dois parafusos do calço de cada dobradiça, a 37 mm da frente.'},
    {k:'furoCaneco', r:'Furo do caneco da dobradiça (Ø35)', t:'seg', ops:MFURO, d:'Furo de Ø35 na porta, onde entra o caneco da dobradiça.'},
    {k:'cavilhaGaveta', r:'Cavilha lateral ↔ frente da gaveta', t:'seg', ops:MFURO, d:'Furos de cavilha Ø8 na lateral da gaveta, onde ela se une à contra-frente e à traseira.'},
    {k:'furoUniao', r:'Furos de união entre laterais, base e topo', t:'seg', ops:SN},
    {k:'distFuroBorda', r:'Distância dos furos às bordas da frente e de trás', t:'mm'},
    {k:'recuoDobradica', r:'Distância da dobradiça às pontas da porta', t:'mm'},
    {k:'furoPinos', r:'Furos de suporte de prateleira (Ø5, sistema 32)', t:'seg', ops:SN},
  ]},
];
SECOES.forEach(s => s.campos.forEach(c => { if (c.sub) c.keys = c.sub.map(x => x[0]); }));
const CONSTR_KEYS = SECOES.flatMap(s => s.campos.flatMap(c => c.keys || [c.k]));
const CAMPOS_MODELO = ['nome', 'L', 'A', 'P', 'esp', 'espFrente', 'prat', 'portas', 'gav', 'gavInt', 'frente', 'topo', 'fundo', 'pos', 'elev', 'qtd', 'fitaC', 'fitaL', 'engrossada', 'tamp', 'L2', 'portaCanto', 'ladoCanto', 'tapaVista', 'aberto', 'ripa', 'nFrisos', 'ripaLarga', 'altInf', 'altForno', 'altMicro', 'infTipo', 'nichoSup', 'vaos', 'div', 'vaosZig', 'desloc', 'nEscada', 'medTotal', 'posBaseM', 'posTopoM', 'prefuro'];

function padraoTipo(tipo) {
  const r = {...TIPOS[tipo], ...(db.modelos[tipo] || {})};
  let cm = null; try { cm = typeof db !== 'undefined' && db.construcao ? construcaoDe(tipo) : null; } catch (e) {}
  if (r.topo === 'balcao') r.topo = cm && cm.reguaFrontal ? ({emPe:'reguaEmPe', emPeFora:'reguaEmPe', J:'reguaEmPe', deitada:'travessas', inteiro:'inteiro'})[cm.reguaFrontal] : db.cfg.topoBalcao;
  return r;
}
function mod(tipo, extra = {}) {
  const t = padraoTipo(tipo), c = db.cfg, cm = ['caixa', 'cantoL', 'cama', 'mesa', 'painel', 'torre'].includes(kindDe(tipo)) || TIPOS[tipo]?.cm ? construcaoDe(tipo) : null;
  return Object.assign({id:uid(), tipo, nome:t.nome, L:t.L, A:t.A, P:t.P, esp:t.esp || (cm && TIPOS[tipo].espK ? +cm[TIPOS[tipo].espK] || 15 : 0) || (cm ? +(kindDe(tipo) === 'painel' ? (['ripaUsinada', 'ripaLarga'].includes(t.estilo) ? (cm.espRipas || 15) : (cm.espPainel || 15)) : cm.espCaixa) : c.espPadrao), espFrente:t.espFrente || (cm ? +cm.espFrente : (t.esp || c.espPadrao)), cor:c.corPadrao, corFrente:c.corFrentePadrao,
    prat:t.prat || 0, portas:t.portas || 0, gav:t.gav || 0, fundo:t.fundo ?? (cm ? cm.fundoModulo !== 'sem' : c.fundoPadrao), topo:t.topo || 'inteiro', pos:t.pos || 'chao',
    elev:t.elev || 1500, qtd:t.qtd || 1, L2:t.L2 || t.L, portaCanto:t.portaCanto || 0, ladoCanto:t.ladoCanto || 'esq', tapaVista:t.tapaVista ?? false, aberto:t.aberto || 'nenhum', gavInt:t.gavInt || 0, frente:t.frente || (cm && cm.tipoFrente === 'embutir' ? 'embutida' : 'sobreposta'), engrossada:!!t.engrossada, tamp:t.tamp || 'nenhum', fitaC:t.fitaC ?? 0, fitaL:t.fitaL ?? 0, ripa:t.ripa || 30, nFrisos:t.nFrisos ?? 2, ripaLarga:t.ripaLarga || 200, altInf:t.altInf ?? 800, altForno:t.altForno || 600, altMicro:t.altMicro || 450, infTipo:t.infTipo || 'porta', nichoSup:t.nichoSup || 400, vaos:t.vaos || 1}, extra);
}
function novoAmbiente(nome) { return {id:uid(), nome, modulos:[]}; }
function novoProjeto(nome) {
  const a = novoAmbiente('Ambiente 1');
  return {id:uid(), nome, cliente:'', telefone:'', ambientes:[a], ambAtual:a.id, criado:Date.now(), mod:Date.now(), thumb:null};
}

/* ---------- armazenamento (por navegador) ---------- */
const LS = 'corte-exato-projetos-v1';
let db = null;
try { const r = localStorage.getItem(LS); if (r) db = JSON.parse(r); } catch (e) {}
if (!db || !Array.isArray(db.projetos)) db = {cfg:{}, atual:null, projetos:[]};
db.cfg = Object.assign({}, CFG_PADRAO, db.cfg);
db.cfg.precos = Object.assign({}, CFG_PADRAO.precos, db.cfg.precos);
db.cfg.etq = Object.assign({}, CFG_PADRAO.etq, db.cfg.etq);
if (!db.ajustesPrint390) { Object.assign(db.cfg, AJUSTES_USUARIO); db.ajustesPrint390 = true; }
if (!db.ajustesPrint391) {
  if (db.cfg.canalFundo === 8) db.cfg.canalFundo = 5;
  if (db.cfg.recuoFundo !== undefined) { db.cfg.recuoRasgoLat = db.cfg.recuoRasgoBase = db.cfg.recuoRasgoTopo = db.cfg.recuoFundo; }
  db.ajustesPrint391 = true;
}
if (db.cfg.furoDobradica === false) db.cfg.furoCaneco = 'remover';
if (db.cfg.rodape > 0) { db.cfg.reguaBase = true; db.cfg.larguraReguas = db.cfg.rodape; }
delete db.cfg.rodape;
Object.values(db.construcao || {}).forEach(c => { if (c.tipoPratL === 'dividida') c.tipoPratL = 'repartida'; });
Object.values(db.construcao || {}).forEach(c => { if (typeof c.espFundoMod === 'string') c.espFundoMod = parseFloat(c.espFundoMod.split(' ')[1]) || 6; });
Object.values(db.construcao || {}).forEach(c => { if (typeof c.espFundoGav === 'string') { const n = parseFloat(c.espFundoGav.split(' ')[1]); c.espFundoGav = c.espFundoGav.startsWith('MDF') && n ? n : 6; } });
Object.values(db.construcao || {}).forEach(c => { if (c.fundoGaveta === 'pregado') c.fundoGaveta = 'externo'; });
Object.values(db.construcao || {}).forEach(c => { if (c.furacoes === 'sem') { c.furacoes = 'personalizar'; c.furosSel = {escareado:false, corredica:false, cavilha:false, dobradica:false, caneco:false}; } });
Object.values(db.construcao || {}).forEach(c => { if (c.fundoModulo === 'sobreposto') c.fundoModulo = 'externo'; });
Object.values(db.construcao || {}).forEach(c => { if (c.filetamento === 'nenhum') c.filetamento = 'padrao'; });
db.construcao = db.construcao || {};
if (!db.ajustesPrint400) { db.construcao.aereo = constrAereo(); db.ajustesPrint400 = true; }
if (!db.ajusteGiro) { db.construcao.roupeiro = constrGiro(); db.ajusteGiro = true; }
if (!db.ajusteCamas) { const cc = {rodapeCama:false, filetamento:'padrao', furacoes:'conta', fixacaoCama:'parafuso', espCaixa:15, fitaCaixa:0.45, espIntCama:15, fitaIntCama:0.45, espBaseCama:15, fitaBaseCama:0.45, espEstrado:6, fitaEstrado:0.45}; db.construcao.camaSolteiro = {...cc}; db.construcao.camaCasal = {...cc}; db.ajusteCamas = true; }
if (!db.ajusteCamasFix) { ['camaSolteiro', 'camaCasal'].forEach(k => db.construcao[k] = {...(db.construcao[k] || {}), metodoFix:'parafuso', parafusoCaixa:'4x40', metodoFixInt:'parafuso', parafusoInt:'4x40'}); db.ajusteCamasFix = true; }
if (db.ajusteMesas && !db.ajusteMesasLat) { ['mesaEscritorio', 'mesaL'].forEach(k => { const c = db.construcao[k]; if (c && c.descTampoLat === undefined) c.descTampoLat = +c.descTampoEsq || 0; }); }
db.ajusteMesasLat = true;
if (!db.ajustePaineis) { Object.keys(TIPOS).filter(k => TIPOS[k].cat === 'paineis').forEach(k => db.construcao[k] = constrPainel()); db.ajustePaineis = true; }
if (!db.ajustePaineisRipa) { ['painelRipaUsinada', 'cabRipaUsinada'].forEach(k => { db.construcao[k] = {...(db.construcao[k] || constrPainel()), sentidoVeio:'vertical'}; }); Object.keys(TIPOS).filter(k => TIPOS[k].cat === 'paineis').forEach(k => { const c = db.construcao[k]; if (c) { if (c.espRipas === undefined) c.espRipas = 15; if (c.fitaRipas === undefined) c.fitaRipas = 0.45; } }); db.ajustePaineisRipa = true; }
if (!db.ajustePaineisFrisos) { ['painelFrisosH', 'cabFrisosH'].forEach(k => { db.construcao[k] = {...(db.construcao[k] || constrPainel()), sentidoVeio:'vertical'}; }); db.ajustePaineisFrisos = true; }
if (!db.ajustePaineisLarga) { ['painelRipaLarga', 'cabRipaLarga'].forEach(k => { db.construcao[k] = {...(db.construcao[k] || constrPainel()), sentidoVeio:'vertical', furosCavilha:'sem'}; }); db.ajustePaineisLarga = true; }
if (!db.ajusteTorres) { ['torre', 'torreGeladeira'].forEach(k => db.construcao[k] = constrTorre()); db.ajusteTorres = true; }
if (!db.ajusteTorreGel) { db.construcao.torreGeladeira = {...(db.construcao.torreGeladeira || constrTorre()), fundoTorreGel:'sem'}; db.ajusteTorreGel = true; }
if (!db.ajusteEstrutura) { Object.keys(TIPOS).filter(k => TIPOS[k].cat === 'estrutura' && TIPOS[k].cm).forEach(k => db.construcao[k] = constrAvulsa()); db.ajusteEstrutura = true; }
if (!db.ajusteGavetasAv) { Object.keys(TIPOS).filter(k => TIPOS[k].cat === 'gavetas' && TIPOS[k].cm).forEach(k => db.construcao[k] = k === 'gaveteiro' ? {...constrGiro(), ...constrAvulsa(), comRodape:false, reguasReforco:'nenhuma', maoAmiga:'sem'} : constrAvulsa()); db.ajusteGavetasAv = true; }
if (!db.ajustePortasAv) { Object.keys(TIPOS).filter(k => TIPOS[k].cat === 'portas').forEach(k => db.construcao[k] = {...constrAvulsa(), transpasse:k.startsWith('portaDesl') ? 20 : 0}); db.ajustePortasAv = true; }
if (!db.ajusteMesas) { const cm = {estruturaMesa:'simples', descTampoLat:0, descTampoEsq:0, descTampoDir:0, descTampoTras:0, descTampoFrente:0, distReguaTras:100, filetamento:'padrao', furacoes:'conta', metodoFix:'parafuso', parafusoCaixa:'4x40', metodoFixInt:'parafuso', parafusoInt:'4x40', espTampo:15, fitaTampo:0.45, espReguaTras:15, fitaReguaTras:0.45, espCaixa:15, fitaCaixa:0.45}; db.construcao.mesaEscritorio = {...cm}; db.construcao.mesaL = {...cm}; db.ajusteMesas = true; }
if (!db.ajusteRegua) { ['balcao', 'balcaoCantoReto', 'balcaoCantoL', 'balcaoRod', 'balcaoCantoRetoRod', 'balcaoCantoLRod'].forEach(k => { if (db.construcao[k]) Object.assign(db.construcao[k], {tamReguaFrontal:85, acabRegua:'unica', folgaReguaTopo:0}); }); db.ajusteRegua = true; }
if (!db.ajusteBalcao6) { db.construcao.balcaoCantoLRod = {...constrGiro(), comRodape:true, posBase:'entre', tipoLaterais:'simples', reguaFrontal:'emPe', posReguaFrontal:'dentro', posTopo:'entre', reguasReforco:'topo', altReguaReforco:100, transpasse:0, tipoPratL:'inteirica'}; db.ajusteBalcao6 = true; }
if (!db.ajusteBalcao5) { db.construcao.balcaoCantoRetoRod = {...constrGiro(), comRodape:true, posBase:'entre', tipoLaterais:'simples', reguaFrontal:'emPe', posReguaFrontal:'dentro', posTopo:'entre', reguasReforco:'topo', altReguaReforco:100, transpasse:20, tipoDobCanto:'simples'}; db.ajusteBalcao5 = true; }
if (!db.ajusteBalcao4) { db.construcao.balcaoRod = {...constrGiro(), comRodape:true, posBase:'entre', tipoLaterais:'simples', reguaFrontal:'emPe', posReguaFrontal:'dentro', posTopo:'entre', reguasReforco:'topo', altReguaReforco:100, transpasse:20}; db.ajusteBalcao4 = true; }
if (!db.ajusteBalcao3) { db.construcao.balcaoCantoL = {...constrGiro(), comRodape:false, posBase:'baixo', reguaFrontal:'emPe', posReguaFrontal:'dentro', posTopo:'entre', reguasReforco:'topo', altReguaReforco:100, transpasse:0, tipoPratL:'inteirica'}; db.ajusteBalcao3 = true; }
if (!db.ajusteBalcao2) { db.construcao.balcaoCantoReto = {...constrGiro(), comRodape:false, posBase:'baixo', tipoLaterais:'simples', reguaFrontal:'emPe', posReguaFrontal:'dentro', posTopo:'entre', reguasReforco:'topo', altReguaReforco:100, transpasse:20, tipoDobCanto:'simples'}; db.ajusteBalcao2 = true; }
if (!db.ajusteBalcao1) { db.construcao.balcao = {...constrGiro(), comRodape:false, posBase:'baixo', tipoLaterais:'simples', reguaFrontal:'emPe', posReguaFrontal:'dentro', posTopo:'entre', reguasReforco:'topo', altReguaReforco:100, transpasse:20}; db.ajusteBalcao1 = true; }
if (!db.ajusteBalcoes) { ['balcao', 'balcaoCantoReto', 'balcaoCantoL'].forEach(k => db.construcao[k] = {...(db.construcao[k] || {}), comRodape:false}); ['balcaoRod', 'balcaoCantoRetoRod', 'balcaoCantoLRod'].forEach(k => db.construcao[k] = {...(db.construcao[k] || {}), comRodape:true, acabRodape:'frontal'}); db.ajusteBalcoes = true; }
if (!db.ajusteDominus) { db.construcao.armCorrerDominus = {...constrGiro(), transpasse:20, acabRodape:'nenhum', afastadorGav:'dois'}; db.ajusteDominus = true; }
if (!db.ajusteCorrerCanto) { db.construcao.armCorrerCantoReto = {...constrGiro(), transpasse:20, afastadorGav:'dois', espAcabTrilhos:15, fitaAcabTrilhos:0.45}; db.ajusteCorrerCanto = true; }
if (!db.ajusteCorrer) { db.construcao.armCorrer = {...constrGiro(), transpasse:20, construcaoAvancos:'simples', afastadorGav:'dois', espAcabTrilhos:15, fitaAcabTrilhos:0.45}; db.ajusteCorrer = true; }
if (!db.ajusteGiroL) { db.construcao.armGiroCantoL = {...constrGiro(), tipoPratL:'inteirica'}; db.ajusteGiroL = true; }
if (!db.ajusteGiroCanto) { db.construcao.armGiroCantoReto = {...constrGiro(), tipoDobCanto:'simples'}; db.ajusteGiroCanto = true; }
if (!db.ajusteTodosAereos) { ['aereoCantoL', 'aereoCantoReto', 'aereoNicho', 'nicho3', 'microondas'].forEach(k => db.construcao[k] = {...db.construcao.aereo}); db.ajusteTodosAereos = true; }
if (!db.ajusteAereoL) { db.construcao.aereoCantoL = {...(db.construcao.aereoCantoL || {}), transpasse:0, tipoPratL:'inteirica'}; db.ajusteAereoL = true; }
if (!db.ajusteAereoCanto) { db.construcao.aereoCantoReto = {...(db.construcao.aereoCantoReto || {}), transpasse:0, tipoDobCanto:'simples'}; db.ajusteAereoCanto = true; }
if (db.cfg.cobrarProporcional !== undefined) { db.cfg.unidadeChapa = db.cfg.cobrarProporcional ? 'm2' : 'inteiras'; delete db.cfg.cobrarProporcional; }
if (db.cfg.distCopo !== undefined) { if (db.cfg.distCopo !== 22.5) db.cfg.distCaneco = db.cfg.distCopo - 17.5; delete db.cfg.distCopo; }
delete db.cfg.folga; delete db.cfg.refilo; delete db.cfg.recuoFundo; delete db.cfg.furoDobradica;
db.estoque = db.estoque || {};
db.modelos = db.modelos || {};
db.modelosExtra = db.modelosExtra || [];
db.construcao = db.construcao || {};
/* estado de uma conta nova (mesmos ajustes iniciais do app): é a base que o QR da etiqueta usa para só levar o que o móvel tem de diferente */
let DB_BASE = null;
function dbBaseNovo() {
  if (DB_BASE) return DB_BASE;
  const velho = db; db = {cfg:{}, atual:null, projetos:[]};
  try {
    db.cfg = Object.assign({}, CFG_PADRAO, db.cfg);
    db.cfg.precos = Object.assign({}, CFG_PADRAO.precos, db.cfg.precos);
    db.cfg.etq = Object.assign({}, CFG_PADRAO.etq, db.cfg.etq);
    if (!db.ajustesPrint390) { Object.assign(db.cfg, AJUSTES_USUARIO); db.ajustesPrint390 = true; }
    if (!db.ajustesPrint391) {
      if (db.cfg.canalFundo === 8) db.cfg.canalFundo = 5;
      if (db.cfg.recuoFundo !== undefined) { db.cfg.recuoRasgoLat = db.cfg.recuoRasgoBase = db.cfg.recuoRasgoTopo = db.cfg.recuoFundo; }
      db.ajustesPrint391 = true;
    }
    if (db.cfg.furoDobradica === false) db.cfg.furoCaneco = 'remover';
    if (db.cfg.rodape > 0) { db.cfg.reguaBase = true; db.cfg.larguraReguas = db.cfg.rodape; }
    delete db.cfg.rodape;
    Object.values(db.construcao || {}).forEach(c => { if (c.tipoPratL === 'dividida') c.tipoPratL = 'repartida'; });
    Object.values(db.construcao || {}).forEach(c => { if (typeof c.espFundoMod === 'string') c.espFundoMod = parseFloat(c.espFundoMod.split(' ')[1]) || 6; });
    Object.values(db.construcao || {}).forEach(c => { if (typeof c.espFundoGav === 'string') { const n = parseFloat(c.espFundoGav.split(' ')[1]); c.espFundoGav = c.espFundoGav.startsWith('MDF') && n ? n : 6; } });
    Object.values(db.construcao || {}).forEach(c => { if (c.fundoGaveta === 'pregado') c.fundoGaveta = 'externo'; });
    Object.values(db.construcao || {}).forEach(c => { if (c.furacoes === 'sem') { c.furacoes = 'personalizar'; c.furosSel = {escareado:false, corredica:false, cavilha:false, dobradica:false, caneco:false}; } });
    Object.values(db.construcao || {}).forEach(c => { if (c.fundoModulo === 'sobreposto') c.fundoModulo = 'externo'; });
    Object.values(db.construcao || {}).forEach(c => { if (c.filetamento === 'nenhum') c.filetamento = 'padrao'; });
    db.construcao = db.construcao || {};
    if (!db.ajustesPrint400) { db.construcao.aereo = constrAereo(); db.ajustesPrint400 = true; }
    if (!db.ajusteGiro) { db.construcao.roupeiro = constrGiro(); db.ajusteGiro = true; }
    if (!db.ajusteCamas) { const cc = {rodapeCama:false, filetamento:'padrao', furacoes:'conta', fixacaoCama:'parafuso', espCaixa:15, fitaCaixa:0.45, espIntCama:15, fitaIntCama:0.45, espBaseCama:15, fitaBaseCama:0.45, espEstrado:6, fitaEstrado:0.45}; db.construcao.camaSolteiro = {...cc}; db.construcao.camaCasal = {...cc}; db.ajusteCamas = true; }
    if (!db.ajusteCamasFix) { ['camaSolteiro', 'camaCasal'].forEach(k => db.construcao[k] = {...(db.construcao[k] || {}), metodoFix:'parafuso', parafusoCaixa:'4x40', metodoFixInt:'parafuso', parafusoInt:'4x40'}); db.ajusteCamasFix = true; }
    if (db.ajusteMesas && !db.ajusteMesasLat) { ['mesaEscritorio', 'mesaL'].forEach(k => { const c = db.construcao[k]; if (c && c.descTampoLat === undefined) c.descTampoLat = +c.descTampoEsq || 0; }); }
    db.ajusteMesasLat = true;
    if (!db.ajustePaineis) { Object.keys(TIPOS).filter(k => TIPOS[k].cat === 'paineis').forEach(k => db.construcao[k] = constrPainel()); db.ajustePaineis = true; }
    if (!db.ajustePaineisRipa) { ['painelRipaUsinada', 'cabRipaUsinada'].forEach(k => { db.construcao[k] = {...(db.construcao[k] || constrPainel()), sentidoVeio:'vertical'}; }); Object.keys(TIPOS).filter(k => TIPOS[k].cat === 'paineis').forEach(k => { const c = db.construcao[k]; if (c) { if (c.espRipas === undefined) c.espRipas = 15; if (c.fitaRipas === undefined) c.fitaRipas = 0.45; } }); db.ajustePaineisRipa = true; }
    if (!db.ajustePaineisFrisos) { ['painelFrisosH', 'cabFrisosH'].forEach(k => { db.construcao[k] = {...(db.construcao[k] || constrPainel()), sentidoVeio:'vertical'}; }); db.ajustePaineisFrisos = true; }
    if (!db.ajustePaineisLarga) { ['painelRipaLarga', 'cabRipaLarga'].forEach(k => { db.construcao[k] = {...(db.construcao[k] || constrPainel()), sentidoVeio:'vertical', furosCavilha:'sem'}; }); db.ajustePaineisLarga = true; }
    if (!db.ajusteTorres) { ['torre', 'torreGeladeira'].forEach(k => db.construcao[k] = constrTorre()); db.ajusteTorres = true; }
    if (!db.ajusteTorreGel) { db.construcao.torreGeladeira = {...(db.construcao.torreGeladeira || constrTorre()), fundoTorreGel:'sem'}; db.ajusteTorreGel = true; }
    if (!db.ajusteEstrutura) { Object.keys(TIPOS).filter(k => TIPOS[k].cat === 'estrutura' && TIPOS[k].cm).forEach(k => db.construcao[k] = constrAvulsa()); db.ajusteEstrutura = true; }
    if (!db.ajusteGavetasAv) { Object.keys(TIPOS).filter(k => TIPOS[k].cat === 'gavetas' && TIPOS[k].cm).forEach(k => db.construcao[k] = k === 'gaveteiro' ? {...constrGiro(), ...constrAvulsa(), comRodape:false, reguasReforco:'nenhuma', maoAmiga:'sem'} : constrAvulsa()); db.ajusteGavetasAv = true; }
    if (!db.ajustePortasAv) { Object.keys(TIPOS).filter(k => TIPOS[k].cat === 'portas').forEach(k => db.construcao[k] = {...constrAvulsa(), transpasse:k.startsWith('portaDesl') ? 20 : 0}); db.ajustePortasAv = true; }
    if (!db.ajusteMesas) { const cm = {estruturaMesa:'simples', descTampoLat:0, descTampoEsq:0, descTampoDir:0, descTampoTras:0, descTampoFrente:0, distReguaTras:100, filetamento:'padrao', furacoes:'conta', metodoFix:'parafuso', parafusoCaixa:'4x40', metodoFixInt:'parafuso', parafusoInt:'4x40', espTampo:15, fitaTampo:0.45, espReguaTras:15, fitaReguaTras:0.45, espCaixa:15, fitaCaixa:0.45}; db.construcao.mesaEscritorio = {...cm}; db.construcao.mesaL = {...cm}; db.ajusteMesas = true; }
    if (!db.ajusteRegua) { ['balcao', 'balcaoCantoReto', 'balcaoCantoL', 'balcaoRod', 'balcaoCantoRetoRod', 'balcaoCantoLRod'].forEach(k => { if (db.construcao[k]) Object.assign(db.construcao[k], {tamReguaFrontal:85, acabRegua:'unica', folgaReguaTopo:0}); }); db.ajusteRegua = true; }
    if (!db.ajusteBalcao6) { db.construcao.balcaoCantoLRod = {...constrGiro(), comRodape:true, posBase:'entre', tipoLaterais:'simples', reguaFrontal:'emPe', posReguaFrontal:'dentro', posTopo:'entre', reguasReforco:'topo', altReguaReforco:100, transpasse:0, tipoPratL:'inteirica'}; db.ajusteBalcao6 = true; }
    if (!db.ajusteBalcao5) { db.construcao.balcaoCantoRetoRod = {...constrGiro(), comRodape:true, posBase:'entre', tipoLaterais:'simples', reguaFrontal:'emPe', posReguaFrontal:'dentro', posTopo:'entre', reguasReforco:'topo', altReguaReforco:100, transpasse:20, tipoDobCanto:'simples'}; db.ajusteBalcao5 = true; }
    if (!db.ajusteBalcao4) { db.construcao.balcaoRod = {...constrGiro(), comRodape:true, posBase:'entre', tipoLaterais:'simples', reguaFrontal:'emPe', posReguaFrontal:'dentro', posTopo:'entre', reguasReforco:'topo', altReguaReforco:100, transpasse:20}; db.ajusteBalcao4 = true; }
    if (!db.ajusteBalcao3) { db.construcao.balcaoCantoL = {...constrGiro(), comRodape:false, posBase:'baixo', reguaFrontal:'emPe', posReguaFrontal:'dentro', posTopo:'entre', reguasReforco:'topo', altReguaReforco:100, transpasse:0, tipoPratL:'inteirica'}; db.ajusteBalcao3 = true; }
    if (!db.ajusteBalcao2) { db.construcao.balcaoCantoReto = {...constrGiro(), comRodape:false, posBase:'baixo', tipoLaterais:'simples', reguaFrontal:'emPe', posReguaFrontal:'dentro', posTopo:'entre', reguasReforco:'topo', altReguaReforco:100, transpasse:20, tipoDobCanto:'simples'}; db.ajusteBalcao2 = true; }
    if (!db.ajusteBalcao1) { db.construcao.balcao = {...constrGiro(), comRodape:false, posBase:'baixo', tipoLaterais:'simples', reguaFrontal:'emPe', posReguaFrontal:'dentro', posTopo:'entre', reguasReforco:'topo', altReguaReforco:100, transpasse:20}; db.ajusteBalcao1 = true; }
    if (!db.ajusteBalcoes) { ['balcao', 'balcaoCantoReto', 'balcaoCantoL'].forEach(k => db.construcao[k] = {...(db.construcao[k] || {}), comRodape:false}); ['balcaoRod', 'balcaoCantoRetoRod', 'balcaoCantoLRod'].forEach(k => db.construcao[k] = {...(db.construcao[k] || {}), comRodape:true, acabRodape:'frontal'}); db.ajusteBalcoes = true; }
    if (!db.ajusteDominus) { db.construcao.armCorrerDominus = {...constrGiro(), transpasse:20, acabRodape:'nenhum', afastadorGav:'dois'}; db.ajusteDominus = true; }
    if (!db.ajusteCorrerCanto) { db.construcao.armCorrerCantoReto = {...constrGiro(), transpasse:20, afastadorGav:'dois', espAcabTrilhos:15, fitaAcabTrilhos:0.45}; db.ajusteCorrerCanto = true; }
    if (!db.ajusteCorrer) { db.construcao.armCorrer = {...constrGiro(), transpasse:20, construcaoAvancos:'simples', afastadorGav:'dois', espAcabTrilhos:15, fitaAcabTrilhos:0.45}; db.ajusteCorrer = true; }
    if (!db.ajusteGiroL) { db.construcao.armGiroCantoL = {...constrGiro(), tipoPratL:'inteirica'}; db.ajusteGiroL = true; }
    if (!db.ajusteGiroCanto) { db.construcao.armGiroCantoReto = {...constrGiro(), tipoDobCanto:'simples'}; db.ajusteGiroCanto = true; }
    if (!db.ajusteTodosAereos) { ['aereoCantoL', 'aereoCantoReto', 'aereoNicho', 'nicho3', 'microondas'].forEach(k => db.construcao[k] = {...db.construcao.aereo}); db.ajusteTodosAereos = true; }
    if (!db.ajusteAereoL) { db.construcao.aereoCantoL = {...(db.construcao.aereoCantoL || {}), transpasse:0, tipoPratL:'inteirica'}; db.ajusteAereoL = true; }
    if (!db.ajusteAereoCanto) { db.construcao.aereoCantoReto = {...(db.construcao.aereoCantoReto || {}), transpasse:0, tipoDobCanto:'simples'}; db.ajusteAereoCanto = true; }
    if (db.cfg.cobrarProporcional !== undefined) { db.cfg.unidadeChapa = db.cfg.cobrarProporcional ? 'm2' : 'inteiras'; delete db.cfg.cobrarProporcional; }
    if (db.cfg.distCopo !== undefined) { if (db.cfg.distCopo !== 22.5) db.cfg.distCaneco = db.cfg.distCopo - 17.5; delete db.cfg.distCopo; }
    delete db.cfg.folga; delete db.cfg.refilo; delete db.cfg.recuoFundo; delete db.cfg.furoDobradica;
    db.estoque = db.estoque || {};
    db.modelos = db.modelos || {};
    db.modelosExtra = db.modelosExtra || [];
    db.construcao = db.construcao || {};
    DB_BASE = {cfg:JSON.parse(JSON.stringify(db.cfg)), construcao:JSON.parse(JSON.stringify(db.construcao))};
  } finally { db = velho; }
  return DB_BASE;
}
// migra projetos da versão anterior (sem ambientes)
db.projetos.forEach(p => {
  if (!Array.isArray(p.ambientes)) {
    const a = {id:uid(), nome:p.nome || 'Ambiente 1', modulos:p.modulos || []};
    p.ambientes = [a]; p.ambAtual = a.id; delete p.modulos;
  }
  p.mod = p.mod || p.criado || Date.now();
  if (!p.ambientes.find(a => a.id === p.ambAtual)) p.ambAtual = p.ambientes[0].id;
});
if (!db.projetos.length) {
  const p = novoProjeto('Cozinha exemplo');
  p.cliente = 'Cliente exemplo';
  p.ambientes[0].nome = 'Cozinha';
  p.ambientes[0].modulos = [
    mod('balcao', {nome:'Balcão da pia', L:1200}),
    mod('gaveteiro', {nome:'Gaveteiro', corFrente:'Freijó'}),
    mod('balcaoGav', {nome:'Balcão cooktop', L:800, corFrente:'Freijó'}),
    mod('aereo', {nome:'Aéreo da pia', L:1200}),
    mod('aereo', {nome:'Aéreo 1 porta', L:500, portas:1, corFrente:'Freijó'}),
    mod('aereo', {nome:'Aéreo depurador', L:800}),
  ];
  db.projetos.push(p); db.atual = p.id;
}
if (!db.projetos.find(p => p.id === db.atual)) db.atual = db.projetos[0].id;
function salvar() {
  db.salvoEm = Date.now();
  if (typeof agendarNuvem === 'function') agendarNuvem();
  try { localStorage.setItem(LS, JSON.stringify(db)); }
  catch (e) { db.projetos.forEach(p => { if (p.id !== db.atual) p.thumb = null; }); try { localStorage.setItem(LS, JSON.stringify(db)); } catch (e2) {} }
}
const projAtual = () => db.projetos.find(p => p.id === db.atual);
const ambAtual = () => { const p = projAtual(); return p.ambientes.find(a => a.id === p.ambAtual) || p.ambientes[0]; };
const nModulos = p => p.ambientes.reduce((s, a) => s + a.modulos.length, 0);

/* ---------- gerador de peças ---------- */
function gerarCantoL(m, cfg, add, pecas, avisos, matCx, matFr, nDob, pux, matFundo) {
  // braço A ao longo da parede (largura L) e braço B saindo da parede (largura L2), ambos com profundidade P
  const t = +m.esp, P = m.P, ef = cfg.espFundo, f = {c:1, l:0, cor:m.cor};
  const RD = cfg._rodape;
  if (RD) {
    const hR = RD.h, eb = RD.espBase || t, matB = `MDF ${eb}mm ${m.cor}`, fr = cfg.recuoRodape;
    m = {...m, A:m.A - hR};
    add('Rodapé: travessa', P - fr - 2 * eb, hR, Math.max(2, Math.ceil(m.L / 600)) + Math.max(1, Math.ceil(m.L2 / 600)), matB, null);
    add('Rodapé: régua de trás', m.L, hR, 1, matB, null); add('Rodapé: régua de trás', m.L2 - eb, hR, 1, matB, null);
    if (RD.acab !== 'nenhum') { add('Acabamento do rodapé (frente lado A)', m.L - P + fr, hR, 1, matB, f); add('Acabamento do rodapé (frente lado B)', m.L2 - P + fr - eb, hR, 1, matB, f); }
    if (RD.acab === 'todos') add('Acabamento do rodapé (lateral)', P - fr, hR, 2, matB, {c:1, l:1, cor:m.cor});
  }
  const inteira = cfg._pratL === 'inteirica';
  add('Lateral', m.A, P, 2, matCx, f, 'lateral');
  const matP = `MDF ${cfg._espPrat || t}mm ${m.cor}`, mF = matFundo || `HDF ${ef}mm`, pp = P - cfg.recuoPrat;
  const peca = (nome, a, b, prof, q, mat) => {
    if (inteira) add(`${nome} em L (inteiriça)`, a, b, q, mat, {c:2, l:0, cor:m.cor}, 'base', {recorteL:prof});
    else { add(`${nome} lado A`, a, prof, q, mat, f, 'base'); add(`${nome} lado B`, b - prof, prof, q, mat, f, 'base'); }
  };
  peca('Base', m.L - t, m.L2 - t, P, 1, matCx);
  if (m.topo === 'reguaEmPe' || m.topo === 'travessas') {
    const lt = cfg.largTravessa;
    add('Travessa traseira lado A', m.L - t, lt, 1, matCx, null); add('Travessa traseira lado B', m.L2 - t - lt, lt, 1, matCx, null);
    add(m.topo === 'reguaEmPe' ? 'Régua superior em pé lado A' : 'Travessa da frente lado A', m.L - P, lt, 1, matCx, f);
    add(m.topo === 'reguaEmPe' ? 'Régua superior em pé lado B' : 'Travessa da frente lado B', m.L2 - P, lt, 1, matCx, f);
  } else peca('Topo', m.L - t, m.L2 - t, P, 1, matCx);
  peca('Prateleira', m.L - t - cfg.folgaPrat, m.L2 - t - cfg.folgaPrat, pp, m.prat, matP);
  if (m.fundo && cfg.tipoFundo !== 'nenhum') { add('Fundo lado A', m.L - 4, m.A - 4, 1, mF, null); add('Fundo lado B', m.L2 - 4, m.A - 4, 1, mF, null); }
  if (cfg._maoAmiga === 'com') { add('Mão amiga lado A (no módulo e na parede)', m.L - 2 * t, cfg._largMao || cfg.largTravessa, 2, matCx, f); add('Mão amiga lado B (no módulo e na parede)', m.L2 - P - t, cfg._largMao || cfg.largTravessa, 2, matCx, f); }
  const h = m.A - cfg.descTopo - cfg.descBase;
  const wA = m.L - P - cfg.descLaterais - cfg.descVaos / 2, wB = m.L2 - P - cfg.descLaterais - cfg.descVaos / 2;
  add('Porta lado A', h, wA, 1, matFr, {c:2, l:2, cor:m.corFrente}, 'porta');
  add('Porta lado B', h, wB, 1, matFr, {c:2, l:2, cor:m.corFrente}, 'porta');
  if (wA < 150 || wB < 150) avisos.push(`${m.nome}: portas muito estreitas; aumente os lados do canto.`);
  if (inteira) avisos.push(`${m.nome}: peças em L inteiriças ocupam o retângulo inteiro no plano de corte; o recorte sai no DXF.`);
  return {pecas, avisos, hGav:0, frentes:[], cantoL:{wA, wB, h, hR:RD ? RD.h : 0}, ferr:{dob:2 * nDob(h) + 2, corr:0, pux:pux ? 1 : 0, pit:cfg._pinos ? 8 * m.prat : 0}};
}
/* divisões internas desenhadas: árvore de vãos. nó = {} (vão) ou {o:'v'|'h', n:[filhos], s:[mm|null], tp:'prat'|'fixa'} */
function arvoreDiv(m) {
  if (m.div) return m.div;
  const nv = Math.max(1, +m.vaos || 1), prat = +m.prat || 0, porV = Math.ceil(prat / nv);
  let resto = prat;
  const folha = n => n > 0 ? {o:'h', n:Array.from({length:n + 1}, () => ({})), tp:'prat'} : {};
  if (nv === 1) return folha(prat);
  return {o:'v', n:Array.from({length:nv}, () => { const k = Math.min(porV, resto); resto -= k; return folha(k); })};
}
function layoutDiv(no, x, y, w, h, t, cam, out) {
  out = out || {vaos:[], vert:[], horiz:[]};
  if (!no || !no.o || !no.n || no.n.length < 2) { out.vaos.push({cam, x, y, w, h}); return out; }
  (out.nos = out.nos || {})[cam] = {x, y, w, h};
  const tt = no.dup ? 2 * t : t, rec = no.o === 'h' ? (no.tp || 'prat') === 'prat' : !!no.rec;
  const n = no.n.length, tot = (no.o === 'v' ? w : h) - (n - 1) * tt, s = no.s || [];
  const todos = no.n.every((_, i) => s[i] > 0), fixo = i => s[i] > 0 && !(todos && i === n - 1);
  let soma = 0, nAuto = 0; no.n.forEach((_, i) => { if (fixo(i)) soma += s[i]; else nAuto++; });
  const auto = nAuto ? Math.max(0, (tot - soma) / nAuto) : 0;
  let pos = no.o === 'v' ? x : y + h;
  no.n.forEach((ch, i) => {
    const sz = fixo(i) ? s[i] : auto;
    const fx = (no.fix || [])[i] || '';
    if (no.o === 'v') { layoutDiv(ch, pos, y, sz, h, t, cam + '.' + i, out); pos += sz; if (i < n - 1) { out.vert.push({x:pos, y, w:tt, h, cam, i, rec, dup:!!no.dup, fix:fx}); pos += tt; } }
    else { pos -= sz; layoutDiv(ch, x, pos, w, sz, t, cam + '.' + i, out); if (i < n - 1) { pos -= tt; out.horiz.push({x, y:pos, w, h:tt, tp:no.tp || 'prat', cam, i, rec, dup:!!no.dup, fix:fx}); } }
  });
  return out;
}
function noDiv(raiz, cam) { let n = raiz; for (const i of cam.split('.').slice(1)) n = n && n.n ? n.n[+i] : null; return n; }
function portasVaos(m) {
  if (!m.div) return 0;
  const conta = n => !n ? 0 : (n.porta ? 1 : 0) + (n.n || []).reduce((a, c) => a + conta(c), 0);
  return conta(m.div);
}
function nPratMod(m) {
  if (kindDe(m.tipo) !== 'caixa') return +m.prat || 0;
  const conta = n => !n || !n.o ? 0 : (n.o === 'h' && (n.tp || 'prat') === 'prat' ? n.n.length - 1 : 0) + n.n.reduce((a, c) => a + conta(c), 0);
  return conta(arvoreDiv(m));
}
/* nichos decorativos: formas de frente (mm, y para cima) */
function nichoFormas(m) {
  const T = TIPOS[m.tipo] || {}, est = T.estilo || 'ret', L = +m.L, A = +m.A, t = +m.esp || 15;
  const ret = (x, y, w, h, extra) => ({ret:true, x, y, w, h, pts:[[x, y], [x + w, y], [x + w, y + h], [x, y + h]], ...(extra || {})});
  if (est === 'kit3') { const sq = +m.L2 || 200, gap = Math.round(L * 0.06); return [ret(0, 0, L, A), ret(gap, A + 40, sq, sq), ret(L - gap - sq, A + 40, sq, sq)]; }
  if (est === 'kitQuad') { const a = A, b = Math.round(A * 5 / 6), c = Math.round(A * 2 / 3); return [ret(0, 0, a, a), ret(a + 60, Math.round(a * 0.55), b, b), ret(Math.round(a * 0.35), a + 60, c, c)]; }
  if (est === 'zig') {
    const N = Math.max(2, +m.vaosZig || T.vaosZig || 3), d = clamp(m.desloc != null ? +m.desloc : Math.round(L * 0.25), 0, Math.round(L / 2 - 2 * t)), hv = (A - (N + 1) * t) / N, placas = [];
    for (let i = 0; i <= N; i++) placas.push({x:i % 2 ? d : 0, y:i * (hv + t), w:L - d, h:t, nome:'prateleira', fita:{c:1, l:2}});
    for (let i = 0; i < N; i++) { const y = i * (hv + t) + t; placas.push({x:d, y, w:t, h:hv, nome:'divisória', fita:{c:1, l:0}}); placas.push({x:L - d - t, y, w:t, h:hv, nome:'divisória', fita:{c:1, l:0}}); }
    return [{zig:true, placas, pts:[[0, 0], [L, 0], [L, A], [0, A]]}];
  }
  if (est === 'escada') { const N = clamp(+m.nEscada || 3, 2, 8), tot = m.medTotal === true; let Lc = L, Ac = A, d; if (tot) { d = m.desloc != null ? clamp(+m.desloc, 0, Math.round(L * 0.8)) : Math.round(L * 0.3); Lc = Math.max(50, L - d); Ac = Math.round(A / N * 10) / 10; } else d = m.desloc != null ? clamp(+m.desloc, 0, L) : Math.round(L * 0.45); const out = []; for (let i = 0; i < N; i++) out.push(ret(i % 2 ? d : ((i / 2) % 2 && !tot ? Math.round(Lc * 0.1) : 0), i * Ac, Lc, Ac)); return out; }
  if (est === 'div') { const xd = Math.round(L * 0.42); return [ret(0, 0, L, A, {divs:[{x:xd, y:t, w:t, h:A - 2 * t, nome:'Divisória do nicho'}, {x:xd + t, y:Math.round(A / 2 - t / 2), w:L - xd - 2 * t, h:t, nome:'Prateleira do nicho'}]})]; }
  if (est === 'casa') { const hp = Math.max(t * 3, A - L / 2); return [{pts:[[0, 0], [L, 0], [L, hp], [L / 2, A], [0, hp]]}]; }
  if (est === 'hex') { const h = L * Math.sqrt(3) / 2; return [{pts:[[L / 4, 0], [3 * L / 4, 0], [L, h / 2], [3 * L / 4, h], [L / 4, h], [0, h / 2]]}]; }
  if (est === 'los') return [{pts:[[L / 2, 0], [L, A / 2], [L / 2, A], [0, A / 2]]}];
  return [ret(0, 0, L, A)];
}
function nichoBBox(m) { const pts = nichoFormas(m).flatMap(f => f.pts); return {w:Math.max(...pts.map(p => p[0])) - Math.min(...pts.map(p => p[0])), h:Math.max(...pts.map(p => p[1])) - Math.min(...pts.map(p => p[1]))}; }
function offsetPoligono(pts, d) {
  // polígono convexo em sentido anti-horário: desloca cada lado para dentro e cruza
  const n = pts.length, linhas = pts.map((p, i) => { const q = pts[(i + 1) % n], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L; return {p:[p[0] + nx * d, p[1] + ny * d], dx, dy}; });
  return linhas.map((l1, i) => { const l0 = linhas[(i - 1 + n) % n], den = l0.dx * l1.dy - l0.dy * l1.dx; if (Math.abs(den) < 1e-9) return l1.p; const tt = ((l1.p[0] - l0.p[0]) * l1.dy - (l1.p[1] - l0.p[1]) * l1.dx) / den; return [l0.p[0] + l0.dx * tt, l0.p[1] + l0.dy * tt]; });
}
function alturaReguas(m, cfg) { return kindDe(m.tipo) === 'caixa' && m.pos === 'chao' && cfg.reguaBase ? cfg.larguraReguas : 0; }
function larguraTamp(m) { return ({esq:1, dir:1, ambos:2}[m.tamp] || 0) * (+m.esp); }
function frentesModulo(m, cfg) {
  // posições das frentes em coordenadas do módulo (x a partir da esquerda, y a partir da base da caixa)
  const t = +m.esp, emb = m.frente === 'embutida', dv = cfg.descVaos, avisos = [];
  let x0 = emb ? t + cfg.descEmbutida : cfg.descLaterais;
  let x1 = emb ? m.L - t - cfg.descEmbutida : m.L - cfg.descLaterais;
  const folgaR = m.topo === 'reguaEmPe' && !emb ? (cfg._folgaReguaTopo !== undefined ? cfg._folgaReguaTopo : (m.gav > 0 ? cfg.folgaReguaGaveta : cfg.folgaReguaPorta)) : 0;
  let yTop = emb ? m.A - t - cfg.descEmbutida : m.A - cfg.descTopo - folgaR;
  let yBot = emb ? t + cfg.descEmbutida : cfg.descBase;
  if (TIPOS[m.tipo]?.canto && m.portaCanto > 0) { if (m.ladoCanto === 'esq') x0 = Math.max(x0, x1 - m.portaCanto); else x1 = Math.min(x1, x0 + m.portaCanto); }
  const frentes0 = [];
  const correr = TIPOS[m.tipo]?.correr;
  if (correr) {
    // portas de correr: internas entre as laterais (trilho em cima e embaixo) ou suspensas por fora da caixa
    const tr = cfg._transpasse || 20, n = Math.max(2, m.portas || 2);
    let cx0 = correr === 'interno' ? t : cfg.descLaterais, cx1 = correr === 'interno' ? m.L - t : m.L - cfg.descLaterais;
    if (TIPOS[m.tipo]?.canto && m.portaCanto > 0) { if (m.ladoCanto === 'esq') cx0 = Math.max(cx0, cx1 - m.portaCanto); else cx1 = Math.min(cx1, cx0 + m.portaCanto); }
    const cyB = correr === 'interno' ? t + 5 : cfg.descBase, cyT = correr === 'interno' ? m.A - t - 5 : m.A - cfg.descTopo;
    const Wc = cx1 - cx0, wp = (Wc + (n - 1) * tr) / n;
    for (let i = 0; i < n; i++) frentes0.push({tipo:'porta', correr, trilho:i % 2, x:cx0 + i * (wp - tr), y:cyB, w:wp, h:cyT - cyB});
    return {frentes:frentes0, zona:0, avisos};
  }
  const W = x1 - x0, H = yTop - yBot, frentes = [];
  let zona = 0;
  if (m.gav > 0) zona = m.portas > 0 ? m.gav * cfg.altGaveta : H + dv;
  if (m.portas > 0 && zona > H - 200) { avisos.push(`${m.nome}: gavetas ocupam altura demais; as portas ficariam muito baixas.`); zona = Math.max(0, H - 200); }
  if (m.gav > 0) {
    const he = zona / m.gav - dv;
    for (let i = 0; i < m.gav; i++) frentes.push({tipo:'gaveta', x:x0, y:yTop - i * (he + dv) - he, w:W, h:he});
  }
  if (m.portas > 0) {
    const hp = H - (m.gav > 0 ? zona : 0), wp = (W - dv * (m.portas - 1)) / m.portas;
    for (let i = 0; i < m.portas; i++) frentes.push({tipo:'porta', x:x0 + i * (wp + dv), y:yBot, w:wp, h:hp});
  }
  return {frentes, zona, avisos};
}
function corredica(prof, cfg) {
  // espaço livre: profundidade menos o que o fundo do móvel ocupa e o afastamento até ele
  const livre = prof - (cfg._descFundo || 0) - (cfg._afastGaveta ?? 30);
  const auto = clamp(Math.floor(livre / 50) * 50, 250, 600);
  return cfg.profGaveta > 0 && cfg.profGaveta <= livre ? cfg.profGaveta : auto;
}
function geoPainel(m, cfg) {
  // posições em coordenadas do painel: x da esquerda, y de baixo; frisos com 4 mm de largura
  const cm = construcaoDe(m.tipo), T = TIPOS[m.tipo] || {}, est = T.estilo || 'lisa', fw = 4, L = m.L, A = m.A;
  const vX = [], hY = [];
  if (est === 'ripaUsinada') {
    const n = Math.max(2, Math.round(L / (m.ripa || 30))), st = L / n;
    for (let i = 1; i < n; i++) vX.push(i * st);
    if (cm.extremEsq !== 'ripa') vX.unshift(fw / 2);
    if (cm.extremDir !== 'ripa') vX.push(L - fw / 2);
  }
  if (est === 'frisosH') { const n = m.nFrisos ?? 2; for (let i = 1; i <= n; i++) hY.push(A * i / (n + 1)); }
  const nDiv = cm.divisaoPainel === '600' ? Math.max(1, Math.ceil(L / 600)) : 1;
  // ripa larga: ripas sobre um painel de fundo, com friso (vão de 4 mm) entre elas e, se escolhido, nas bordas
  const ripas = [];
  if (est === 'ripaLarga') {
    const n = Math.max(1, Math.round(L / (m.ripaLarga || 200))), gE = cm.extremEsq !== 'ripa' ? fw : 0, gD = cm.extremDir !== 'ripa' ? fw : 0;
    const w = (L - gE - gD - (n - 1) * fw) / n;
    for (let i = 0; i < n; i++) ripas.push({x:gE + i * (w + fw), w});
  }
  const tipoA = cm.tipoArmacao || 'sem', eA = +cm.espArmacao || 15, lt = cfg.largTravessa || 100, dn = 20;
  const off = v => v === 'dentro' ? dn : v === 'fora' ? -dn : 0;
  const xL = off(cm.posArmEsq), xR = L - off(cm.posArmDir), yT = A - off(cm.posArmTopo);
  const fe = cm.fechamentoArm || 'ambos', cima = fe !== 'baixo', baixo = fe !== 'cima';
  const larg = tipoA === 'caixa' ? eA : lt;            // quanto cada lateral ocupa na largura
  return {cm, est, fw, vX, hY, nDiv, ripas, tR:+cm.espRipas || 15, tP:+cm.espPainel || 15, cav:cm.furosCavilha === 'com', wDiv:L / nDiv, tipoA, eA, lt, xL, xR, yT, cima, baixo, larg,
    prof:tipoA === 'sem' ? 0 : tipoA === 'caixa' ? lt : eA, hor:cm.sentidoVeio !== 'vertical', prem:cm.filetamento === 'todos'};
}
function gerarModulo(m, cfg) {
  cfg = cfgModulo(m, cfg);
  const t = +m.esp, tf = +(m.espFrente || m.esp), pecas = [], avisos = [];
  const ef = cfg.espFundo, kind = kindDe(m.tipo), T = TIPOS[m.tipo] || {};
  const matCx = `MDF ${t}mm ${m.cor}`, matFr = `MDF ${tf}mm ${m.corFrente}`;
  const add = (nome, c, l, q, mat, fita, furo, extra) => {
    c = Math.round(c * 10) / 10; l = Math.round(l * 10) / 10;
    const espFitaP = mat === matFr ? cfg._fitaFrente : mat === matCx ? cfg._fitaCaixa : undefined;
    if (c > 0 && l > 0 && q > 0) pecas.push({mod:m.nome, nome, c, l, q, mat, fita, furo, ...(espFitaP !== undefined ? {espFitaP} : {}), ...(cfg._semFuros ? {semFuros:cfg._semFuros} : {}), ...(extra || {})});
  };
  const nDob = h => h <= 900 ? 2 : h <= 1600 ? 3 : 4;
  const pux = cfg.puxador === 'barra';
  const matFundoDe = (sel, cor) => { const [tp, e] = String(sel || `HDF ${ef}`).split(' '); return tp === 'MDF' ? `MDF ${e}mm ${cor}` : `HDF ${e}mm`; };
  const matFundo = cfg._matFundo ? matFundoDe(cfg._matFundo, m.cor) : `HDF ${ef}mm`;
  const efG = cfg._espFundoGav || ef, matFundoG = cfg._matFundoGav ? matFundoDe(cfg._matFundoGav, 'Branco TX') : `HDF ${ef}mm`;
  const eg = cfg._espGav || 15, matGav = `MDF ${eg}mm Branco TX`;
  if (kind === 'mesa') {
    const M = cfg._mesa || {est:'simples', dE:0, dD:0, dT:0, dF:0, dist:100, et:t, er:t};
    const et = M.et, er = M.er, matT = `MDF ${et}mm ${m.cor}`, matR = `MDF ${er}mm ${m.cor}`;
    const dob = M.est === 'dobrada', eng = M.est === 'engrossada', eg = 70;
    const ft = {c:2, l:2, cor:m.cor}, fl = {c:1, l:1, cor:m.cor};
    const tTot = dob ? 2 * et : et, tL = dob ? 2 * t : t, hL = m.A - tTot, Pl = m.P - M.dT - M.dF, hR = 300;
    const tampo = (nome, c, l, f) => {
      add(nome, c, l, 1, matT, f);
      if (dob) add(`${nome} (segunda chapa)`, c, l, 1, matT, null);
      if (eng) { add(`Engrosso do ${nome.toLowerCase()} (comprimento)`, c, eg, 2, matT, null); add(`Engrosso do ${nome.toLowerCase()} (largura)`, l - 2 * eg, eg, 2, matT, null); }
    };
    const lateral = q => {
      add('Lateral', hL, Pl, q, matCx, fl);
      if (dob) add('Lateral (segunda chapa)', hL, Pl, q, matCx, null);
      if (eng) add('Engrosso da lateral', hL, eg, 2 * q, matCx, null);
    };
    if (T.emL) {
      tampo('Tampo lado A', m.L, m.P, ft);
      tampo('Tampo lado B', m.L2 - m.P, m.P, {c:2, l:1, cor:m.cor});
      lateral(2);
      add('Painel de apoio do canto', hL, m.P - 2 * tL, 1, matCx, {c:1, l:0, cor:m.cor});
      add('Régua traseira lado A', m.L - M.dE - 2 * tL, hR, 1, matR, {c:1, l:0, cor:m.cor});
      add('Régua traseira lado B', m.L2 - m.P - M.dD - tL, hR, 1, matR, {c:1, l:0, cor:m.cor});
    } else {
      tampo('Tampo', m.L, m.P, ft);
      lateral(2);
      add('Régua traseira', m.L - M.dE - M.dD - 2 * tL, hR, 1, matR, {c:1, l:0, cor:m.cor});
    }
    return {pecas, avisos, hGav:0, frentes:[], ferr:{dob:0, corr:0, pux:0}};
  }
  if (kind === 'cama') {
    const C = cfg._cama || {ei:t, eb:t, ee:6, rod:false};
    const fc2 = {c:1, l:0, cor:m.cor}, Li = m.L - 2 * t, Pi = m.P - 2 * t;
    const matI = `MDF ${C.ei || t}mm ${m.cor}`, matB = `MDF ${C.eb || t}mm ${m.cor}`, matE = `MDF ${C.ee || 6}mm ${m.cor}`;
    const hR = C.rod ? cfg.larguraReguas : 0, A = m.A - hR, ei = C.ei || t;
    add('Lateral da cama', m.P, A, 2, matCx, fc2);
    add('Cabeceira e peseira (caixa)', Li, A, 2, matCx, fc2);
    add('Base da cama', Li, Pi, 1, matB, null);
    const hDiv = A - (C.eb || t);
    if (T.casal) { add('Divisória longitudinal', Pi, hDiv, 1, matI, null); add('Divisória transversal', (Li - ei) / 2, hDiv, 2, matI, null); }
    else add('Divisória transversal', Li, hDiv, 1, matI, null);
    add('Régua de apoio do estrado', Pi, 50, 2, matI, null);
    if (m.estrado !== false) {
      if (Pi > Math.max(cfg.chapaC, cfg.chapaL)) { add('Estrado', Li, Pi / 2, 2, matE, null); avisos.push(`${m.nome}: estrado dividido em duas peças por ser maior que a chapa.`); }
      else add('Estrado', Pi, Li, 1, matE, null);
    }
    if (hR) { const fr = cfg.recuoRodape; add('Rodapé da cama (comprimento)', m.P - 2 * fr, hR, 2, matB, {c:1, l:0, cor:m.cor}); add('Rodapé da cama (largura)', m.L - 2 * fr - 2 * (C.eb || t), hR, 2, matB, {c:1, l:0, cor:m.cor}); }
    return {pecas, avisos, hGav:0, frentes:[], ferr:{dob:0, corr:0, pux:0}};
  }
  if (kind === 'painel') {
    const G = geoPainel(m, cfg), cm = G.cm, matP = `MDF ${G.est === 'ripaLarga' ? G.tP : m.esp}mm ${m.corFrente}`, matA = `MDF ${G.eA}mm ${m.cor}`, xP = {espFitaP:+(['ripaUsinada', 'ripaLarga'].includes(G.est) ? cm.fitaRipas : cm.fitaPainel) || 0.45};
    const grupos = {};
    const cavX = [], cavY = [];
    if (G.est === 'ripaLarga') {
      // ripas: todas as bordas com fita; cavilhas no meio da ripa, a cada 300 mm no máximo
      const nC = Math.max(2, Math.ceil((m.A - 100) / 300) + 1);
      for (let j = 0; j < nC; j++) cavY.push(50 + (m.A - 100) * j / (nC - 1));
      const gr = {};
      G.ripas.forEach(r => { cavX.push(r.x + r.w / 2); const w = Math.round(r.w * 10) / 10, k = w; (gr[k] = gr[k] || {w, q:0}).q++; });
      Object.values(gr).forEach(g => {
        const cv = G.cav ? (G.hor ? cavY.map(y => ({u:g.w / 2, v:y})) : cavY.map(y => ({u:y, v:g.w / 2}))) : null;
        add('Ripa larga', G.hor ? g.w : m.A, G.hor ? m.A : g.w, g.q, `MDF ${G.tR}mm ${m.corFrente}`, {c:2, l:2, cor:m.corFrente}, null, {espFitaP:+cm.fitaRipas || 0.45, ...(cv ? {cavilhas:cv} : {})});
      });
    }
    for (let i = 0; i < G.nDiv; i++) {
      const x0 = i * G.wDiv, x1 = x0 + G.wDiv, ladoE = i === 0, ladoD = i === G.nDiv - 1;
      const vx = G.vX.filter(x => x >= x0 - 0.01 && x <= x1 + 0.01).map(x => Math.round((x - x0) * 10) / 10), hy = G.hY.map(y => Math.round(y * 10) / 10);
      const nLat = G.prem ? 2 : (ladoE ? 1 : 0) + (ladoD ? 1 : 0);
      const cx = G.cav ? cavX.filter(x => x > x0 && x < x1).flatMap(x => cavY.map(y => G.hor ? {u:Math.round((x - x0) * 10) / 10, v:Math.round(y * 10) / 10} : {u:Math.round(y * 10) / 10, v:Math.round((x - x0) * 10) / 10})) : [];
      const pc = G.hor ? {c:G.wDiv, l:m.A, fita:{c:2, l:nLat, cor:m.corFrente}, frisos:{u:vx, v:hy}, cavilhas:cx} : {c:m.A, l:G.wDiv, fita:{c:nLat, l:2, cor:m.corFrente}, frisos:{u:hy, v:vx}, cavilhas:cx};
      const k = JSON.stringify(pc); (grupos[k] = grupos[k] || {...pc, q:0}).q++;
    }
    const base = G.est === 'ripaLarga' ? 'Painel de fundo das ripas' : G.est === 'ripaUsinada' ? 'Painel ripado (usinado)' : G.est === 'frisosH' ? 'Painel com frisos horizontais' : 'Painel';
    const nome = G.nDiv > 1 ? `${base} (dividido a cada 600 mm)` : base;
    Object.values(grupos).forEach(g => { const fr = g.frisos.u.length || g.frisos.v.length ? {frisos:g.frisos} : {}; const cv = g.cavilhas.length ? {cavilhas:g.cavilhas} : {}; add(nome, g.c, g.l, g.q, matP, g.fita, null, {...(G.est === 'ripaLarga' ? {espFitaP:+cm.fitaPainel || 0.45} : xP), ...fr, ...cv}); });
    if (G.cav) avisos.push(`${m.nome}: furos de cavilha Ø8 no painel de fundo e nas ripas (camada FURO_8).`);
    if (G.vX.length || G.hY.length) avisos.push(`${m.nome}: os frisos saem no DXF na camada FRISO_PROF_3.`);
    if (G.nDiv === 1 && Math.max(m.L, m.A) > cfg.chapaC) avisos.push(`${m.nome}: painel maior que a chapa; use Divisão do Painel > Dividido a Cada 600mm.`);
    if (G.tipoA !== 'sem') {
      const caixaA = G.tipoA === 'caixa', nb = caixaA ? 'Armação em pé' : 'Armação', xA = {espFitaP:+cm.fitaArmacao || 0.45};
      const fA = G.prem ? {c:2, l:2, cor:m.cor} : caixaA ? {c:1, l:0, cor:m.cor} : null;
      const W = G.xR - G.xL, H = G.yT, nH = (G.cima ? 1 : 0) + (G.baixo ? 1 : 0);
      add(`${nb}: lateral`, H, G.lt, 2, matA, fA, null, xA);
      add(`${nb}: travessa`, W - 2 * G.larg, G.lt, nH, matA, fA, null, xA);
    }
    if (cm.maoAmiga === 'com') add('Mão amiga (no painel e na parede)', G.tipoA === 'sem' ? m.L - 100 : G.xR - G.xL - 2 * G.larg, 100, 2, matA, null, null, {espFitaP:+cm.fitaArmacao || 0.45});
    return {pecas, avisos, hGav:0, frentes:[], ferr:{dob:0, corr:0, pux:0}};
  }
  // frente com estilo (porta ou gaveta): W na horizontal, H na vertical; cIsH = o comprimento da peça é a altura
  const frenteEstilo = (nome, W, H, q, estilo, matF, cor, cIsH, furo) => {
    const pos = (x, y) => cIsH ? {u:y, v:x} : {u:x, v:y}, C = cIsH ? H : W, Lw = cIsH ? W : H, f4 = {c:2, l:2, cor};
    const ret = (x0, y0, x1, y1, ly) => { const a = pos(x0, y0), b = pos(x1, y1); return {u0:Math.min(a.u, b.u), v0:Math.min(a.v, b.v), u1:Math.max(a.u, b.u), v1:Math.max(a.v, b.v), ly}; };
    const mg = Math.min(70, W / 4, H / 4);
    if (estilo === 'aluminio') { avisos.push(`${m.nome}: ${nome.toLowerCase()} em perfil de alumínio com ${Math.round(W)} × ${Math.round(H)} mm (${q} un.); compra pronta, fora do plano de corte.`); return; }
    if (estilo === 'provencal') {
      const espA = 6, colA = 10;
      add(`${nome}: montante`, H, mg, 2 * q, matF, {c:2, l:2, cor});
      add(`${nome}: travessa`, W - 2 * mg, mg, 2 * q, matF, {c:2, l:0, cor});
      add(`${nome}: almofada`, H - 2 * mg + 2 * colA, W - 2 * mg + 2 * colA, q, `MDF ${espA}mm ${cor}`, null);
      return;
    }
    if (estilo === 'provencalUsinado') {
      const g = 6, L1 = 'USINAGEM_PROF_5';
      add(nome, C, Lw, q, matF, f4, furo, {usin:[ret(mg, mg, W - mg, mg + g, L1), ret(mg, H - mg - g, W - mg, H - mg, L1), ret(mg, mg + g, mg + g, H - mg - g, L1), ret(W - mg - g, mg + g, W - mg, H - mg - g, L1)]});
      return;
    }
    if (estilo === 'veneziana') {
      const n = Math.max(2, Math.round((W - 2 * mg) / 35)), st = (W - 2 * mg) / (n - 1), us = [];
      for (let i = 0; i < n; i++) { const x = mg + i * st; us.push(ret(x - 4, mg + 10, x + 4, H - mg - 10, 'USINAGEM_PROF_8')); }
      add(nome, C, Lw, q, matF, f4, furo, {usin:us});
      return;
    }
    if (estilo === 'palha') {
      add(nome, C, Lw, q, matF, f4, furo, {usin:[ret(mg, mg, W - mg, H - mg, 'RECORTE_PASSANTE')]});
      avisos.push(`${m.nome}: palhinha de ${Math.round(W - 2 * mg + 30)} × ${Math.round(H - 2 * mg + 30)} mm por ${nome.toLowerCase()} (já com 15 mm de sobra em cada lado).`);
      return;
    }
    if (estilo === 'ripaUsinada') {
      const n = Math.max(2, Math.round(W / 30)), st = W / n, xs = [];
      for (let i = 1; i < n; i++) xs.push(Math.round(i * st * 10) / 10);
      add(nome, C, Lw, q, matF, f4, furo, {frisos:cIsH ? {u:[], v:xs} : {u:xs, v:[]}});
      return;
    }
    if (estilo === 'ripaLarga') {
      const n = Math.max(2, Math.round(W / 100)), w = W / n;
      add(`${nome}: ripa larga`, H, w, n * q, matF, f4);
      avisos.push(`${m.nome}: ${n} ripas de ${fmtN(w, 1)} mm por ${nome.toLowerCase()}, coladas lado a lado.`);
      return;
    }
    add(nome, C, Lw, q, matF, f4, furo);
  };
  if (kind === 'avulsa' && (T.estiloFrente || T.correr)) {
    const q = m.qtd || 1, mat = `MDF ${t}mm ${m.corFrente}`;
    if (T.correr) {
      frenteEstilo('Porta deslizante', m.A, m.L, q, 'mdf', mat, m.corFrente, true, null);
      if (m.A > 1200) avisos.push(`${m.nome}: porta de correr com ${m.A} mm de largura; considere mais portas.`);
      return {pecas, avisos, hGav:0, frentes:[], ferr:{dob:0, corr:0, pux:pux ? q : 0, kitCorrer:Math.ceil(q / 2)}};
    }
    // giro: L = altura, A = largura, dobradiças ao longo da altura; báscula: dobradiças ao longo da largura
    frenteEstilo(T.bascula ? 'Porta báscula' : 'Porta', m.A, m.L, q, T.estiloFrente, mat, m.corFrente, !T.bascula, 'porta');
    if (T.bascula) avisos.push(`${m.nome}: use pistão a gás ou articulador para segurar a porta aberta.`);
    return {pecas, avisos, hGav:0, frentes:[], ferr:{dob:q * nDob(T.bascula ? m.A : m.L), corr:0, pux:pux ? q : 0}};
  }
  const cmA = T.cm ? construcaoDe(m.tipo) : {}, premA = cmA.filetamento === 'todos', xFA = T.fitaK && cmA[T.fitaK] ? {espFitaP:+cmA[T.fitaK]} : null;
  if (kind === 'baseAv') {
    const q = m.qtd || 1, nTr = cmA.reguasInternasBase === 'sem' ? 2 : Math.max(2, Math.ceil(m.L / 600) + 1), ea = +cmA.espAcabBase || t, matA = `MDF ${ea}mm ${m.cor}`;
    const fB = premA ? {c:2, l:2, cor:m.cor} : {c:1, l:0, cor:m.cor};
    add('Base: régua da frente e de trás', m.L, m.A, 2 * q, matCx, fB, null, xFA);
    add('Base: travessa', m.P - 2 * t, m.A, nTr * q, matCx, premA ? fB : null, null, xFA);
    if (cmA.acabRodapeBase === 'frontal' || cmA.acabRodapeBase === 'todos') add('Acabamento da base (frente)', m.L + (cmA.acabRodapeBase === 'todos' ? 2 * ea : 0), m.A, q, matA, {c:1, l:cmA.acabRodapeBase === 'todos' ? 2 : 0, cor:m.cor}, null, cmA.fitaAcabBase ? {espFitaP:+cmA.fitaAcabBase} : null);
    if (cmA.acabRodapeBase === 'todos') add('Acabamento da base (lateral)', m.P, m.A, 2 * q, matA, {c:1, l:0, cor:m.cor}, null, cmA.fitaAcabBase ? {espFitaP:+cmA.fitaAcabBase} : null);
    if (cmA.reguasCimaBase === 'com') add('Base: régua de cima', m.L, cfg.largTravessa || 100, 2 * q, matCx, fB, null, xFA);
    return {pecas, avisos, hGav:0, frentes:[], ferr:{dob:0, corr:0, pux:0}};
  }
  if (kind === 'nichoDec') {
    const q = m.qtd || 1, P = +m.P, fita = {c:1, l:0, cor:m.cor}, pv = P - (m.fundo ? 6 : 0);
    const formas = nichoFormas(m);
    formas.forEach((f, iF) => {
      const suf = formas.length > 1 ? ` ${iF + 1}` : '';
      if (f.zig) {
        const pf = m.prefuro !== false, dB = Math.round(Math.min(40, Math.max(15, pv * 0.2))), agg = {};
        const horiz = f.placas.filter(pl => pl.w > pl.h), vert = f.placas.filter(pl => pl.h >= pl.w);
        f.placas.forEach(pl => {
          let us = [];
          if (pl.w > pl.h && pf) us = vert.filter(dv => Math.abs(dv.y - (pl.y + pl.h)) < 1 || Math.abs(dv.y + dv.h - pl.y) < 1).map(dv => Math.round((dv.x + dv.w / 2 - pl.x) * 10) / 10).filter(u => u > 0 && u < pl.w); us = [...new Set(us)].sort((a, b) => a - b);
          const par = us.length ? us.flatMap(u => [dB, pv - dB].map(v => ({u, v}))) : undefined;
          const c = Math.max(pl.w, pl.h), k = pl.nome + '|' + c.toFixed(1) + '|' + JSON.stringify(us);
          agg[k] = agg[k] || {nome:pl.nome, c, fita:pl.fita, n:0, par}; agg[k].n++;
        });
        Object.values(agg).forEach(a => add(`Nicho Zig: ${a.nome}`, a.c, pv, a.n * q, matCx, {...a.fita, cor:m.cor}, null, {parafusos:a.par}));
        if (m.fundo) avisos.push(`${m.nome}: o Zig é vazado; o fundo foi ignorado.`);
        return;
      }
      if (f.ret) {
        const bB = (m.posBaseM || 'baixo') === 'baixo', tC = (m.posTopoM || 'cima') === 'cima', pf = m.prefuro !== false;
        const dB = Math.round(Math.min(40, Math.max(15, pv * 0.2))), vs = [dB, pv - dB], par = us => pf ? us.flatMap(u => vs.map(v => ({u:Math.round(u * 10) / 10, v}))) : undefined;
        const divs = f.divs || [], dVert = divs.filter(dv => dv.h > dv.w), dHor = divs.filter(dv => dv.w >= dv.h);
        // base / tampo: furos onde as laterais encostam (se a peça passa por baixo/por cima) e onde as divisórias em pé encostam
        const furosBT = inteira => { const x0 = inteira ? 0 : t; return [...(inteira ? [t / 2, f.w - t / 2] : []), ...dVert.map(dv => dv.x + t / 2 - x0)]; };
        const wB = bB ? f.w : f.w - 2 * t, wT = tC ? f.w : f.w - 2 * t;
        if (bB === tC) add(`Nicho${suf}: tampo e base`, wB, pv, 2 * q, matCx, fita, null, {parafusos:par(furosBT(bB))});
        else { add(`Nicho${suf}: base`, wB, pv, q, matCx, fita, null, {parafusos:par(furosBT(bB))}); add(`Nicho${suf}: tampo`, wT, pv, q, matCx, fita, null, {parafusos:par(furosBT(tC))}); }
        // laterais: furos quando base/tampo ficam por dentro, e onde as prateleiras encostam
        const hL = f.h - (bB ? t : 0) - (tC ? t : 0), yL0 = bB ? t : 0;
        const usL = [...(bB ? [] : [t / 2]), ...(tC ? [] : [hL - t / 2])], usD = dHor.filter(dv => dv.x + dv.w >= f.w - t - 1).map(dv => dv.y + t / 2 - yL0), usE = dHor.filter(dv => dv.x <= t + 1).map(dv => dv.y + t / 2 - yL0);
        if (!usD.length && !usE.length) add(`Nicho${suf}: lateral`, hL, pv, 2 * q, matCx, fita, null, {parafusos:par(usL)});
        else { add(`Nicho${suf}: lateral esquerda`, hL, pv, q, matCx, fita, null, {parafusos:par([...usL, ...usE])}); add(`Nicho${suf}: lateral direita`, hL, pv, q, matCx, fita, null, {parafusos:par([...usL, ...usD])}); }
        divs.forEach(dv => { const vert = dv.h > dv.w, us = vert ? dHor.filter(h2 => Math.abs(h2.x - (dv.x + dv.w)) < 2).map(h2 => h2.y + t / 2 - dv.y) : [];
          add(`Nicho${suf}: ${dv.nome.replace(' do nicho', '').toLowerCase()}`, vert ? dv.h : dv.w, pv, q, matCx, fita, null, {parafusos:par(us)}); });
        if (m.fundo) add(`Nicho${suf}: fundo`, f.w, f.h, q, `HDF 6mm ${m.cor}`, null);
      } else {
        const n = f.pts.length, ang = f.pts.map((p, i) => { const a = f.pts[(i - 1 + n) % n], b = f.pts[(i + 1) % n], v1 = [a[0] - p[0], a[1] - p[1]], v2 = [b[0] - p[0], b[1] - p[1]]; return Math.acos((v1[0] * v2[0] + v1[1] * v2[1]) / (Math.hypot(...v1) * Math.hypot(...v2))) * 180 / Math.PI; });
        const agg = {};
        f.pts.forEach((p, i) => { const qn = f.pts[(i + 1) % n], len = Math.round(Math.hypot(qn[0] - p[0], qn[1] - p[1]) * 10) / 10, c1 = (180 - ang[i]) / 2, c2 = (180 - ang[(i + 1) % n]) / 2, k = `${len}|${c1.toFixed(1)}|${c2.toFixed(1)}`; agg[k] = agg[k] || {len, c1, c2, n:0}; agg[k].n++; });
        Object.values(agg).forEach(a => add(`Nicho${suf}: lado (pontas a ${fmtN(Math.round(Math.max(a.c1, a.c2) * 10) / 10, 1)}°)`, a.len, pv, a.n * q, matCx, fita));
        if (m.fundo) { const bb = nichoBBox(m); add(`Nicho${suf}: fundo (recortar no formato)`, Math.round(bb.w), Math.round(bb.h), q, `HDF 6mm ${m.cor}`, null); }
        avisos.push(`${m.nome}: lados com as pontas em ângulo (medida pela face de fora). Corte em esquadrejadeira inclinada ou na CNC.`);
      }
    });
    return {pecas, avisos, hGav:0, frentes:[], ferr:{dob:0, corr:0, pux:0}};
  }
  if (kind === 'tamburato') {
    const q = m.qtd || 1, ec = +cmA.espCaixa || 6, nc = cmA.tipoEspTamb === 'dupla' ? 2 : 1, hq = Math.max(10, m.P - 2 * nc * ec);
    const fC = premA ? {c:2, l:2, cor:m.cor} : null, xC = cmA.fitaCaixa ? {espFitaP:+cmA.fitaCaixa} : null;
    add('Tamburato: capa', m.L, m.A, 2 * nc * q, `MDF ${ec}mm ${m.cor}`, fC, null, xC);
    add('Tamburato: quadro (comprimento)', m.L, hq, 2 * q, matCx, null);
    add('Tamburato: quadro (largura)', m.A - 2 * t, hq, 2 * q, matCx, null);
    if (cmA.reguasIntTamb === 'com') { const n = Math.max(1, Math.ceil(m.L / 400) - 1); add('Tamburato: régua interna', m.A - 2 * t, hq, n * q, matCx, null); }
    if (m.P - 2 * nc * ec < 10) avisos.push(`${m.nome}: espessura total pequena para as capas escolhidas.`);
    avisos.push(`${m.nome}: preencha o miolo com colmeia; a borda leva fita de ${m.P} mm.`);
    return {pecas, avisos, hGav:0, frentes:[], ferr:{dob:0, corr:0, pux:0}};
  }
  if (kind === 'armacaoAv') {
    const q = m.qtd || 1, lt = cfg.largTravessa || 100, larg = T.caixa ? t : lt, nb = T.caixa ? 'Armação em pé' : 'Armação';
    const fA = premA ? {c:2, l:2, cor:m.cor} : T.caixa ? {c:1, l:0, cor:m.cor} : null, fe = T.caixa ? 'ambos' : (cmA.fechamentoArm || 'ambos');
    add(`${nb}: lateral`, m.A, lt, 2 * q, matCx, fA, null, xFA);
    add(`${nb}: travessa`, m.L - 2 * larg, lt, (fe === 'ambos' ? 2 : 1) * q, matCx, fA, null, xFA);
    if (cmA.maoAmiga === 'com') add('Mão amiga (na armação e na parede)', m.L - 2 * larg, 100, 2 * q, matCx, null, null, xFA);
    return {pecas, avisos, hGav:0, frentes:[], ferr:{dob:0, corr:0, pux:0}};
  }
  if (kind === 'avulsa' && T.cm) {
    const q = m.qtd || 1, fl = premA ? {c:2, l:2, cor:m.cor} : {c:m.fitaC || 0, l:m.fitaL || 0, cor:m.cor};
    if (m.engrossada || cmA.engrossamento === 'engrossado') {
      const mg = cfg.margemEngrossada;
      add(`${m.nome} (engrossada)`, m.L + 2 * mg, m.A + 2 * mg, q, matCx, fl, null, xFA);
      add(`${m.nome} (reforço)`, m.L + 2 * mg, m.A + 2 * mg, q, matCx, null);
    } else add(m.nome, m.L, m.A, q, matCx, fl, null, xFA);
    return {pecas, avisos, hGav:0, frentes:[], ferr:{dob:0, corr:0, pux:0, pit:T.fixMode === 'prat' && cmA.suportePrat === 'pitao' ? 4 * q : 0}};
  }
  if (kind === 'avulsa') {
    const cor = T.frente ? m.corFrente : m.cor, q = m.qtd || 1;
    if (m.engrossada) {
      const mg = cfg.margemEngrossada;
      add(`${m.nome} (engrossada)`, m.L + 2 * mg, m.A + 2 * mg, q, `MDF ${t}mm ${cor}`, {c:m.fitaC || 0, l:m.fitaL || 0, cor}, T.porta ? 'porta' : null);
      add(`${m.nome} (reforço)`, m.L + 2 * mg, m.A + 2 * mg, q, `MDF ${t}mm ${cor}`, null);
      if (mg) avisos.push(`${m.nome}: cortada com ${mg} mm a mais em cada lado para refilar depois de colar.`);
    } else add(m.nome, m.L, m.A, q, `MDF ${t}mm ${cor}`, {c:m.fitaC || 0, l:m.fitaL || 0, cor}, T.porta ? 'porta' : null);
    return {pecas, avisos, hGav:0, frentes:[], ferr:{dob:T.porta ? q * nDob(m.L) : 0, corr:0, pux:T.porta && pux ? q : 0}};
  }
  const caixaGaveta = (n, hFrente, largInterna, prof, rot = 'gaveta') => {
    const corr = corredica(prof, cfg);
    const hc = Math.max(60, Math.round(hFrente - 50));
    const cw = largInterna - cfg.folgaCorredica, ec = eg, cn = cfg.canalFundo, fg = 2 * cfg.folgaFundo;
    const enc = cfg.encaixeFundoGav;
    const reb = enc === 'rebaixo';
    const xg = {efR:efG, ...(cfg._fitaGav ? {espFitaP:cfg._fitaGav} : {})};
    add(`Lateral ${rot}`, corr, hc, 2 * n, matGav, {c:1, l:0, cor:'Branco TX'}, 'gavLat', {...xg, ...(enc === 'laterais' || enc === '4lados' || reb ? {rasgo:'gavLat', ...(reb ? {rebaixoGav:true} : {})} : {})});
    add(`Contra-frente/traseira ${rot}`, cw - 2 * ec, hc - (reb ? 0 : cfg.denteGaveta), 2 * n, matGav, {c:1, l:0, cor:'Branco TX'}, 'gavCF', {...xg, ...(enc === '4lados' || reb ? {rasgo:'gavCF', ...(reb ? {rebaixoGav:true} : {})} : {})});
    const fw = enc === 'pregado' ? cw : enc === 'interno' ? cw - 2 * ec - fg : cw - 2 * ec + 2 * cn - fg;
    const fl = enc === '4lados' || reb ? corr - 2 * ec + 2 * cn - fg : enc === 'interno' ? corr - 2 * ec - fg : corr;
    add(`Fundo ${rot}`, fw, fl, n, matFundoG, null);
    return corr;
  };
  if (kind === 'cantoL') return gerarCantoL(m, cfg, add, pecas, avisos, matCx, matFr, nDob, pux, matFundo);
  if (kind === 'torre') {
    const cm = construcaoDe(m.tipo), tl = cfg._lateralDupla ? 2 * t : t, Li = m.L - 2 * tl;
    const fl = cfg._filetamento === 'todos' ? {c:2, l:2, cor:m.cor} : {c:1, l:0, cor:m.cor}, fF = {c:2, l:2, cor:m.corFrente}, dv = cfg.descVaos;
    const baseBaixo = (m.posBaseM || cm.posBase) === 'baixo', topoCima = m.posTopoM ? m.posTopoM === 'cima' : cm.posReguaFrontal === 'cima';
    const tfu = cfg.tipoFundo, temFundo = tfu !== 'nenhum', enc = tfu === 'encaixado', reb = tfu === 'rebaixo', ef = cfg.espFundo;
    const px = {mx:cfg._mx, pinos:false}, rgL = temFundo && (enc || reb) ? {rasgo:'lat', efR:ef, ...(reb ? {rebaixo:true} : {})} : {};
    const emb = cm.tipoFrente === 'embutir', wF = emb ? Li - 2 * cfg.descEmbutida : m.L - 2 * cfg.descLaterais;
    const ed = +cm.espDiv || t, matD = `MDF ${ed}mm ${m.cor}`, pD = m.P - (+cm.recuoHoriz || 0) - (cfg._descFundo || 0);
    const fundoDe = h => { if (!temFundo) return; const extra = enc || reb ? 2 * cfg.canalFundo - 2 * cfg.folgaFundo : tfu === 'interno' ? -2 * cfg.folgaFundo : 0; return tfu === 'sobreposto' ? [m.L - 4, h - 4] : [Li + extra, h + extra]; };
    let dob = 0, corr = 0, nFr = 0;
    const hLat = m.A - (baseBaixo && !T.geladeira ? t : 0) - (topoCima ? t : 0);
    add('Lateral', hLat, m.P, 2, matCx, fl, 'lateral', {...rgL, ...px});
    if (tl > t) add('Reforço da lateral', hLat, m.P, 2, matCx, fl, null, px);
    add('Topo', topoCima ? m.L : Li, m.P, 1, matCx, fl, 'base', px);
    const rr = cfg._reguasReforco, ar = cfg._altRegua || cfg.largTravessa;
    if (rr === 'horizontais' || rr === 'topo' || rr === 'baixo') add('Régua de reforço', Li, ar, rr === 'horizontais' ? 2 : 1, matCx, fl);
    if (rr === 'verticais') add('Régua de reforço vertical', m.A - 2 * t, ar, 2, matCx, fl);
    if (T.geladeira) {
      const hN = m.nichoSup || 400;
      add('Base do nicho de cima', Li, pD, 1, matD, fl, 'base');
      const fd = fundoDe(hN); if (fd) add('Fundo do nicho de cima', fd[0], fd[1], 1, matFundo, null);
      if (cm.fundoTorreGel === 'com') { const fg = fundoDe(m.A - hN - (cm.posBase === 'baixo' ? 0 : 0)); if (fg) add('Fundo do vão da geladeira', fg[0], fg[1], 1, matFundo, null); }
      const n = m.portas || 0;
      if (n) { const h = hN - cfg.descTopo - dv / 2, w = (wF - dv * (n - 1)) / n; add('Porta do nicho de cima', h, w, n, matFr, fF, 'porta'); dob += n * nDob(h); nFr += n; }
      avisos.push(`${m.nome}: vão livre para a geladeira de ${Math.round(Li)} mm de largura por ${Math.round(m.A - hN - (topoCima ? 0 : 0) - ed)} mm de altura.`);
    } else {
      const y1 = m.altInf ?? 800, y2 = y1 + (m.altForno || 600), y3 = y2 + (m.altMicro || 450);
      add('Base', baseBaixo ? m.L : Li, m.P, 1, matCx, fl, 'base', px);
      add('Prateleira divisória (nichos)', Li - cfg.folgaPrat, pD, y1 > t ? 3 : 2, matD, fl, null, cm.fitaDiv ? {espFitaP:+cm.fitaDiv} : null);
      const f1 = y1 > t ? fundoDe(y1) : null, f2 = m.A - y3 > 100 ? fundoDe(m.A - y3) : null;
      if (f1) add('Fundo da parte de baixo', f1[0], f1[1], 1, matFundo, null);
      if (f2) add('Fundo da parte de cima', f2[0], f2[1], 1, matFundo, null);
      if (y1 > 150) {
        if (m.infTipo === 'gav') {
          const n = Math.max(1, m.gav || 2), h = (y1 - cfg.descBase - dv / 2 - dv * (n - 1)) / n;
          add('Frente de gaveta', wF, h, n, matFr, fF); caixaGaveta(n, h, Li, m.P); corr += n; nFr += n;
        } else { const h = y1 - cfg.descBase - dv / 2; add('Porta de baixo', h, wF, 1, matFr, fF, 'porta'); dob += nDob(h); nFr++; }
      }
      if (m.A - y3 > 150) { const h = m.A - y3 - cfg.descTopo - dv / 2; add('Porta de cima', h, wF, 1, matFr, fF, 'porta'); dob += nDob(h); nFr++; }
      if (y3 > m.A - t) avisos.push(`${m.nome}: os nichos passam da altura da torre; diminua as alturas.`);
      avisos.push(`${m.nome}: nicho do forno com ${Math.round(Li)} × ${Math.round((m.altForno || 600) - ed)} mm e do micro-ondas com ${Math.round(Li)} × ${Math.round((m.altMicro || 450) - ed)} mm (vão livre).`);
    }
    const nTamp = {esq:1, dir:1, ambos:2}[m.tamp] || 0;
    if (nTamp) add('Tamponamento', m.A, m.P + (+m.espFrente || t) + cfg.folgaTamp, nTamp, `MDF ${cfg._espTamp || t}mm ${m.corFrente}`, {c:2, l:1, cor:m.corFrente});
    return {pecas, avisos, hGav:0, frentes:[], ferr:{dob, corr, pux:pux ? nFr : 0, pit:0}};
  }
  if (kind === 'gaveta') {
    const q = m.qtd || 1;
    if (T.semFrente && T.nome === 'Sapateira') {
      const cs = construcaoDe(m.tipo), es = +cs.espSapateira || 15, n0 = pecas.length;
      caixaGaveta(q, m.A, m.L - 2 * t, m.P, 'sapateira');
      pecas.slice(n0).forEach(p => { if (!p.nome.startsWith('Fundo')) { p.mat = `MDF ${es}mm Branco TX`; if (cs.fitaSapateira) p.espFitaP = +cs.fitaSapateira; } if (cs.constrSapateira === 'sem' && p.nome.startsWith('Contra-frente')) { p.q = q; p.nome = 'Frente baixa sapateira'; } });
      return {pecas, avisos, hGav:0, frentes:[], ferr:{dob:0, corr:q, pux:0}};
    }
    if (T.semFrente) { caixaGaveta(q, m.A, m.L - 2 * t, m.P, T.nome === 'Sapateira' ? 'sapateira' : 'gaveta'); return {pecas, avisos, hGav:0, frentes:[], ferr:{dob:0, corr:q, pux:0}}; }
    if (T.estiloFrente) frenteEstilo('Frente de gaveta', m.L, m.A, q, T.estiloFrente, matFr, m.corFrente, false, null);
    else add('Frente de gaveta', m.L, m.A, q, matFr, {c:2, l:2, cor:m.corFrente});
    caixaGaveta(q, m.A, m.L - 2 * t, m.P);
    return {pecas, avisos, hGav:0, frentes:[], ferr:{dob:0, corr:q, pux:pux && T.estiloFrente !== 'aluminio' ? q : 0}};
  }
  if (kind === 'tempero') {
    const q = m.qtd || 1;
    if (T.invisivel) {
      caixaGaveta(2 * q, 110, m.L - 2 * t, m.P, 'bandeja do porta-tempero');
      add('Montante do porta-tempero', m.A - 100, 80, q, matCx, {c:2, l:0, cor:m.cor});
      return {pecas, avisos, hGav:0, frentes:[], ferr:{dob:0, corr:q, pux:0}};
    }
    const rw = m.L - 40, pr = m.P - 50;
    add('Frente do porta-tempero', m.A, m.L, q, matFr, {c:2, l:2, cor:m.corFrente});
    add('Lateral do porta-tempero', m.A - 60, pr, 2 * q, matCx, {c:1, l:0, cor:m.cor});
    add('Base e topo do porta-tempero', rw - 2 * t, pr, 2 * q, matCx, {c:1, l:0, cor:m.cor});
    add('Prateleira do porta-tempero', rw - 2 * t, pr, 2 * q, matCx, {c:1, l:0, cor:m.cor});
    return {pecas, avisos, hGav:0, frentes:[], ferr:{dob:0, corr:q, pux:pux ? q : 0}};
  }
  // caixa
  const RD = cfg._rodape, hRd = RD ? RD.h : 0, A0 = m.A;
  if (RD) m = {...m, A:m.A - hRd};
  const tl = cfg._lateralDupla ? 2 * t : t, Li = m.L - 2 * tl, lt = cfg.largTravessa;
  const baseBaixo = cfg._posBase === 'baixo', temTopo = m.aberto !== 'topo', topoCima = cfg._posTopo === 'cima' && temTopo;
  const temBase = m.aberto !== 'base';
  const fc = cfg._filetamento === 'todos' ? {c:2, l:2, cor:m.cor} : cfg._filetamento === 'nenhum' ? null : {c:1, l:0, cor:m.cor};
  const tfu = cfg.tipoFundo, temFundo = m.fundo && tfu !== 'nenhum';
  const enc = tfu === 'encaixado', reb = tfu === 'rebaixo', inter = tfu === 'interno';
  const rg = x => temFundo && (enc || reb) ? {rasgo:x, efR:ef, ...(reb ? {rebaixo:true} : {})} : null;
  const px = {mx:cfg._mx, pinos:cfg._pinos};
  // marcações de dobradiça e corrediça nas laterais (u medido a partir da base da lateral)
  const fr = frentesModulo(m, cfg), offU = baseBaixo && temBase ? t : 0;
  const portasF = fr.frentes.filter(f => f.tipo === 'porta'), gavF = fr.frentes.filter(f => f.tipo === 'gaveta');
  const giL = portasF.length ? (m.gavInt || 0) : 0;
  let dobU = [];
  if (portasF.length) { const p0 = portasF[0], n = nDob(p0.h), r0 = cfg.recuoDobradica; dobU = Array.from({length:n}, (_, i) => p0.y + r0 + (p0.h - 2 * r0) * i / (n - 1) - offU); }
  const corrU = [...gavF.map(f => f.y + 30 - offU), ...Array.from({length:giL}, (_, i) => t + 45 + i * 160 - offU)];
  const latX = {...(rg('lat') || {}), ...px, marcCorr:corrU, corrLen:corredica(m.P, cfg)};
  const hLat = m.A - (baseBaixo && temBase ? t : 0) - (topoCima ? t : 0);
  if (portasF.length === 1) {
    add('Lateral', hLat, m.P, 1, matCx, fc, 'lateral', {...latX, marcDob:dobU});
    add('Lateral', hLat, m.P, 1, matCx, fc, 'lateral', latX);
  } else add('Lateral', hLat, m.P, 2, matCx, fc, 'lateral', {...latX, marcDob:dobU});
  if (tl > t) add('Reforço da lateral', hLat, m.P, 2, matCx, fc, null, px);
  const wBase = baseBaixo ? m.L : Li, wTopo = topoCima ? m.L : Li;
  if (temBase) add('Base', wBase, m.P, 1, matCx, fc, 'base', {...(rg('base') || {}), ...px});
  if (!temTopo) {}
  else if (m.topo === 'travessas') add('Travessa', wTopo, lt, 2, matCx, fc);
  else if (m.topo === 'reguaEmPe') { add('Travessa', wTopo, lt, 1, matCx, fc); add(cfg._reguaJ ? 'Régua em J' : 'Régua superior em pé', cfg._reguaPorCima ? m.L : wTopo, lt, 1, matCx, fc); if (cfg._acabReguaL) add('Régua deitada (acabamento em L)', cfg._reguaPorCima ? m.L : wTopo, lt, 1, matCx, fc); }
  else add('Topo', wTopo, m.P, 1, matCx, fc, 'base', {...(rg('topo') || {}), ...px});
  const rr = cfg._reguasReforco, ar = cfg._altRegua || lt;
  if (rr === 'horizontais' || rr === 'topo' || rr === 'baixo') add('Régua de reforço', Li, ar, rr === 'horizontais' ? 2 : 1, matCx, fc);
  if (rr === 'verticais') add('Régua de reforço vertical', m.A - (temBase ? t : 0) - (temTopo ? t : 0), ar, 2, matCx, fc);
  if (cfg._maoAmiga === 'com') { add('Mão amiga (no módulo)', Li, cfg._largMao, 1, matCx, fc); add('Mão amiga (na parede)', Li, cfg._largMao, 1, matCx, fc); }
  const descFundo = !temFundo ? 0 : enc ? cfg.recuoRasgoLat + ef + cfg.vaoRasgoMovel : inter ? cfg.recuoRasgoLat + ef : reb ? ef : 0;
  const ep = cfg._espPrat || t;
  const LD = layoutDiv(arvoreDiv(m), 0, 0, Li, m.A - (temBase ? t : 0) - (temTopo ? t : 0), t, 'r'), aggD = new Map();
  const addD = (nome, c, l, mat, fix) => { const k = `${nome}|${c.toFixed(1)}|${l.toFixed(1)}|${mat}|${fix || ''}`; const e = aggD.get(k); if (e) e.q++; else aggD.set(k, {nome, c, l, mat, fix, q:1}); };
  const dupN = (d, nome) => d.dup ? `${nome} (dupla)` : nome;
  LD.vert.forEach(d => { for (let k = 0; k < (d.dup ? 2 : 1); k++) addD(dupN(d, d.rec ? 'Divisão recuada' : 'Divisória'), d.h, m.P - descFundo - (d.rec ? cfg.recuoPrat : 0), matCx, d.fix); });
  LD.horiz.forEach(d => { for (let k = 0; k < (d.dup ? 2 : 1); k++) d.tp === 'fixa' ? addD(dupN(d, 'Divisória deitada'), d.w, m.P - descFundo, matCx, d.fix) : addD(dupN(d, 'Prateleira'), d.w - cfg.folgaPrat, m.P - cfg.recuoPrat - descFundo, `MDF ${ep}mm ${m.cor}`); });
  aggD.forEach(e => add(e.nome, e.c, e.l, e.q, e.mat, fc, null, {...(e.nome.startsWith('Prateleira') && cfg._fitaPrat ? {espFitaP:cfg._fitaPrat} : {}), ...(e.fix ? {dispMont:NOME_FIX[e.fix] || e.fix, ...(e.fix === 'parafuso' || e.fix === 'semFuro' ? {mx:'nenhum'} : ['cavilha', 'soCavilha'].includes(e.fix) ? {mx:'cavilha8'} : {})} : {})}));
  const nPratD = LD.horiz.filter(d => d.tp !== 'fixa').length, maxPratD = Math.max(0, ...LD.horiz.filter(d => d.tp !== 'fixa').map(d => d.w - cfg.folgaPrat));
  if (temFundo) {
    const extra = enc || reb ? 2 * cfg.canalFundo - 2 * cfg.folgaFundo : inter ? -2 * cfg.folgaFundo : 0;
    const wF = tfu === 'sobreposto' ? m.L - 4 : Li + extra, hF = tfu === 'sobreposto' ? m.A - 4 : m.A - 2 * t + extra;
    if (cfg._configFundo === 'divDivPrat' && nPratD > 0 && !LD.vert.length && tfu !== 'sobreposto') {
      const n = nPratD + 1, hSeg = (m.A - 2 * t - nPratD * t) / n + extra;
      add('Fundo (entre prateleiras)', wF, hSeg, n, matFundo, null);
    } else add('Fundo', wF, hF, 1, matFundo, null);
  }
  if (RD) {
    const wR = RD.lat === 'chao' ? Li : m.L, eb = RD.espBase || t, ea = RD.espAcab || t;
    const matB = `MDF ${eb}mm ${m.cor}`, matA = `MDF ${ea}mm ${m.cor}`, fr = cfg.recuoRodape;
    const nTr = Math.max(2, Math.ceil(wR / 600) + 1), temAcab = RD.acab !== 'nenhum';
    add('Rodapé: régua da frente e de trás', wR - (temAcab && RD.acab === 'todos' && RD.lat !== 'chao' ? 2 * ea : 0), hRd, temAcab ? 1 : 2, matB, temAcab ? null : fc);
    add('Rodapé: travessa', m.P - fr - 2 * eb - (temAcab ? ea : 0), hRd, nTr, matB, null);
    if (temAcab) add('Acabamento do rodapé (frente)', wR, hRd, 1, matA, {c:1, l:0, cor:m.cor});
    if (RD.acab === 'todos' && RD.lat !== 'chao') add('Acabamento do rodapé (lateral)', m.P - fr, hRd, 2, matA, {c:1, l:1, cor:m.cor});
    if (RD.lat === 'chao') pecas.filter(p => p.nome === 'Lateral').forEach(p => p.c = Math.round((p.c + hRd) * 10) / 10);
  }
  const hReg = RD ? 0 : alturaReguas(m, cfg);
  if (hReg) add('Régua da base', m.L - 2 * cfg.afastReguaLat, hReg, 2, matCx, fc);
  const nTamp = {esq:1, dir:1, ambos:2}[m.tamp] || 0;
  const et = cfg._espTamp || tf;
  if (nTamp) add('Tamponamento', (RD ? A0 : m.A) + hReg, m.P + tf + cfg.folgaTamp, nTamp, `MDF ${et}mm ${m.corFrente}`, {c:2, l:1, cor:m.corFrente}, null, cfg._fitaTamp ? {espFitaP:cfg._fitaTamp} : null);

  avisos.push(...fr.avisos);
  if (TIPOS[m.tipo]?.canto && m.tapaVista && cfg._dobCanto !== '90') add(TIPOS[m.tipo]?.correr ? 'Tapa-vista' : 'Régua de apoio da dobradiça (tapa-vista)', m.A, 70, 1, matFr, {c:2, l:0, cor:m.corFrente});
  const gav = fr.frentes.filter(f => f.tipo === 'gaveta'), portas = fr.frentes.filter(f => f.tipo === 'porta');
  if (gav.length) {
    add('Frente de gaveta', gav[0].w, gav[0].h, gav.length, matFr, {c:2, l:2, cor:m.corFrente});
    caixaGaveta(gav.length, gav[0].h, Li, m.P);
  }
  let dob = 0;
  const correr = TIPOS[m.tipo]?.correr;
  if (portas.length && correr === 'interno') {
    const av = cfg.profReguaCorrer;
    if (cfg._avLat) pecas.filter(p => p.nome === 'Lateral' || p.nome === 'Reforço da lateral').forEach(p => p.l = Math.round((p.l + av) * 10) / 10);
    if (cfg._avBT) pecas.filter(p => p.nome === 'Base' || p.nome === 'Topo').forEach(p => p.l = Math.round((p.l + av) * 10) / 10);
    if (cfg._avLat && !cfg._avBT && cfg._posTopo === 'cima') avisos.push(`${m.nome}: com lateral avançada e teto por cima das laterais, use base e teto avançados.`);
  }
  if (portas.length && correr) {
    const p0 = portas[0];
    add('Porta de correr', p0.h, p0.w, portas.length, matFr, {c:2, l:2, cor:m.corFrente});
    if (correr === 'interno' && !cfg._avBT) add('Acabamento do trilho (em cima e embaixo)', Li, cfg.profReguaCorrer, 2, `MDF ${cfg._espTrilho || t}mm ${m.cor}`, fc);
    if (p0.w > 1200) avisos.push(`${m.nome}: porta de correr com ${Math.round(p0.w)} mm de largura; considere mais portas.`);
  } else if (portas.length) {
    const p0 = portas[0];
    add('Porta', p0.h, p0.w, portas.length, matFr, {c:2, l:2, cor:m.corFrente}, 'porta');
    dob = portas.length * nDob(p0.h);
    if (p0.w > cfg.largMaxPorta) avisos.push(`${m.nome}: porta com ${Math.round(p0.w)} mm de largura, acima do limite de ${cfg.largMaxPorta} mm.`);
  }
  const gi = portas.length ? (m.gavInt || 0) : 0;
  if (gi > 0) {
    const la = cfg._ladosAfast ?? 2;
    const corr = caixaGaveta(gi, 150, Li - la * cfg.largAfastador, m.P, 'gaveta interna');
    add('Afastador', corr, cfg.largAfastador, la * gi, matCx, null);
  }
  if (maxPratD > 900 && t < 18) avisos.push(`${m.nome}: prateleira de ${Math.round(maxPratD)} mm em ${t} mm pode envergar.`);
  let corrI = 0, puxI = 0, cabI = 0;
  const arvI = arvoreDiv(m);
  LD.vaos.forEach((v, iv) => {
    const it = (noDiv(arvI, v.cam) || {}).int; if (!it) return;
    const nV = `vão ${iv + 1}`, w = Math.round(v.w), h = Math.round(v.h), n = Math.max(1, it.n || 1), pv = m.P - descFundo;
    if (it.k === 'gaveteiro') {
      const de = cfg.descEmbutida, dvv = cfg.descVaos, hf = (v.h - 2 * de - dvv * (n - 1)) / n;
      add('Frente de gaveta (no vão)', v.w - 2 * de, hf, n, matFr, {c:2, l:2, cor:m.corFrente}); caixaGaveta(n, hf, v.w, pv); corrI += n; puxI += n;
    } else if (it.k === 'gavInt') { caixaGaveta(n, 150, v.w, pv, 'gaveta interna'); corrI += n; }
    else if (it.k === 'sapateira') { caixaGaveta(n, 110, v.w, pv, 'sapateira'); corrI += n; }
    else if (it.k === 'tempero') {
      const rw = v.w - 40, pr = pv - 50;
      add('Frente do porta-tempero', v.h - 2 * cfg.descEmbutida, v.w - 2 * cfg.descEmbutida, 1, matFr, {c:2, l:2, cor:m.corFrente});
      add('Lateral do porta-tempero', v.h - 60, pr, 2, matCx, {c:1, l:0, cor:m.cor});
      add('Base e topo do porta-tempero', rw - 2 * t, pr, 2, matCx, {c:1, l:0, cor:m.cor});
      add('Prateleira do porta-tempero', rw - 2 * t, pr, 2, matCx, {c:1, l:0, cor:m.cor}); corrI += 1; puxI += 1;
    } else if (it.k === 'forno') { avisos.push(`${m.nome}: ${nV} para forno embutido com ${w} × ${h} mm${w < 560 || h < 590 ? ' — pequeno para a maioria dos fornos (mín. 560 × 590 mm)' : ''}.`); }
    else if (it.k === 'micro') { avisos.push(`${m.nome}: ${nV} para micro-ondas com ${w} × ${h} × ${Math.round(pv)} mm${w < 520 || h < 320 ? ' — pequeno para a maioria dos micro-ondas (mín. 520 × 320 mm)' : ''}.`); }
    else if (it.k === 'cabideiro') { cabI++; avisos.push(`${m.nome}: cabideiro no ${nV}: tubo oblongo de ${w - 4} mm e 2 suportes.`); }
  });
  let dobV = 0, kitV = 0, pistV = 0;
  [...LD.vaos, ...Object.entries(LD.nos || {}).map(([cam, b]) => ({cam, ...b}))].forEach((v, iv) => {
    const pt = (noDiv(arvI, v.cam) || {}).porta; if (!pt) return;
    const dvv = cfg.descVaos, emb = m.frente === 'embutida', de = cfg.descEmbutida;
    const crIn = pt.cat === 'correr' && (pt.cr || 'simples') === 'simples';
    const W0 = crIn ? v.w : emb ? v.w - 2 * de : v.w + t - dvv, H0 = crIn ? v.h - 10 : emb ? v.h - 2 * de : v.h + t - dvv, n = Math.max(1, pt.n || 1);
    const nomeP = pt.cat === 'bascula' ? 'Porta báscula (vão)' : pt.cat === 'correr' ? `Porta de correr ${pt.cr || 'simples'} (vão)` : 'Porta (vão)';
    if (pt.cat === 'correr') avisos.push(`${m.nome}: vão ${iv + 1} com kit de trilho para porta de correr ${pt.cr || 'simples'} (${Math.round(v.w)} mm).`);
    let w = W0, h = H0;
    if (pt.cat === 'giro') w = (W0 - dvv * (n - 1)) / n;
    else if (pt.cat === 'bascula') h = (H0 - dvv * (n - 1)) / n;
    else { const tr = cfg._transpasse || 20; w = (W0 + (n - 1) * tr) / n; kitV++; }
    frenteEstilo(nomeP, w, h, n, pt.est || 'mdf', matFr, m.corFrente, true, 'porta');
    if (pt.cat === 'giro') dobV += n * nDob(h); else if (pt.cat === 'bascula') { dobV += 2 * n; pistV += n; }
    if (pt.var !== 'toque' && pt.var !== 'cava' && pt.est !== 'aluminio') puxI += n;
    if (pt.var === 'toque') avisos.push(`${m.nome}: porta do vão ${iv + 1} com fecho toque (${n} un.).`);
    if (pt.cat === 'giro' && w > cfg.largMaxPorta) avisos.push(`${m.nome}: porta do vão ${iv + 1} com ${Math.round(w)} mm de largura, acima do limite de ${cfg.largMaxPorta} mm.`);
  });
  const dob90 = TIPOS[m.tipo]?.canto && !correr && cfg._dobCanto === '90' ? dob : 0;
  if (dob90) dob = 0;
  return {pecas, avisos, hGav:fr.zona, frentes:fr.frentes, ferr:{dob:dob + dobV, dob90, pist:pistV, corr:gav.length + gi + corrI, cab:cabI, pux:pux && !correr ? portas.length + gav.length + puxI : 0, pit:cfg._pinos ? 4 * nPratD : 0, kitCorrer:(correr && portas.length ? 1 : 0) + kitV}};
}

/* ---------- plano de corte (guilhotina) ---------- */
/* otimização: testa várias ordens e regras de encaixe e fica com o resultado que usa menos chapas
   (e, empatando, o que deixa a última chapa mais vazia, ou seja, as outras mais cheias) */
const ORD_CORTE = [
  (a, b) => Math.max(b.c, b.l) - Math.max(a.c, a.l) || b.c * b.l - a.c * a.l,
  (a, b) => b.c * b.l - a.c * a.l,
  (a, b) => Math.min(b.c, b.l) - Math.min(a.c, a.l) || Math.max(b.c, b.l) - Math.max(a.c, a.l),
  (a, b) => (b.c + b.l) - (a.c + a.l),
  (a, b) => b.l - a.l || b.c - a.c,
  (a, b) => b.c - a.c || b.l - a.l,
];
function empacotar(itens, cfg, girar, modo = 'guilhotina') {
  if (!itens.length) return {chapas:[], erros:[]};
  const regras = modo === 'cnc' ? ['bssf', 'blsf', 'baf', 'bl', 'blx', 'cp'] : ['area', 'curto', 'longo'];
  const rf0 = refilos(cfg), W0 = cfg.chapaC - rf0.esq - rf0.dir, H0 = cfg.chapaL - rf0.sup - rf0.inf;
  // sobra aproveitável: maior faixa livre inteira na direita ou embaixo de cada chapa
  const sobra = ch => { let mx = 0, my = 0; ch.pecas.forEach(p => { mx = Math.max(mx, p.x + p.w); my = Math.max(my, p.y + p.h); }); return Math.max((W0 - mx) * H0, (H0 - my) * W0); };
  const cortes = modo === 'cnc' ? [null] : (cfg.prioridadeCorte === 'comprimento' || cfg.prioridadeCorte === 'largura' ? [cfg.prioridadeCorte] : ['auto', 'comprimento', 'largura', 'maior']);
  const nota = r => { const n = r.chapas.length, ult = n ? r.chapas[n - 1].pecas.reduce((s2, p) => s2 + p.w * p.h, 0) : 0, sob = r.chapas.reduce((a, ch) => a + sobra(ch), 0); return r.erros.length * 1e18 + n * 1e14 - sob * 10 + ult * 0.001; };
  let melhor = null; const t0 = Date.now();
  for (const ord of ORD_CORTE) for (const regra of regras) for (const corte of cortes) {
    if (melhor && Date.now() - t0 > 3000) break;
    const r = empacotarUm(itens, cfg, girar, modo, ord, regra, corte);
    if (!melhor || nota(r) < nota(melhor)) melhor = r;
  }
  return melhor;
}
function empacotarUm(itens, cfg, girar, modo, ordFn, regra, corte) {
  const rf = refilos(cfg), W = cfg.chapaC - rf.esq - rf.dir, H = cfg.chapaL - rf.sup - rf.inf, k = cfg.kerf;
  const ord = itens.slice().sort(ordFn);
  const chapas = [], erros = [];
  const opsDe = it => { const o = [[it.c, it.l, false]]; if (girar && it.c !== it.l) o.push([it.l, it.c, true]); return o; };
  if (modo === 'cnc') {
    // MaxRects (melhor encaixe pelo lado menor), com espaçamento da fresa
    for (const it of ord) {
      let best = null;
      for (const ch of chapas) for (const r of ch.livres) for (const [w, h, rot] of opsDe(it)) {
        const ww = w + k, hh = h + k;
        if (ww <= r.w && hh <= r.h) {
          let s1, s2;
          if (regra === 'blsf') { s1 = Math.max(r.w - ww, r.h - hh); s2 = Math.min(r.w - ww, r.h - hh); }
          else if (regra === 'baf') { s1 = r.w * r.h - ww * hh; s2 = Math.min(r.w - ww, r.h - hh); }
          else if (regra === 'bl') { s1 = r.y + hh; s2 = r.x; }
          else if (regra === 'blx') { s1 = r.x + ww; s2 = r.y; }
          else if (regra === 'cp') { s1 = -((r.x === 0 ? hh : 0) + (r.y === 0 ? ww : 0) + (r.x + ww >= W ? hh : 0) + (r.y + hh >= H ? ww : 0) + ch.pecas.reduce((a2, p) => a2 + ((Math.abs(p.x + p.w + k - r.x) < 1 || Math.abs(r.x + ww - p.x) < 1) ? Math.max(0, Math.min(p.y + p.h + k, r.y + hh) - Math.max(p.y, r.y)) : 0) + ((Math.abs(p.y + p.h + k - r.y) < 1 || Math.abs(r.y + hh - p.y) < 1) ? Math.max(0, Math.min(p.x + p.w + k, r.x + ww) - Math.max(p.x, r.x)) : 0), 0)); s2 = Math.min(r.w - ww, r.h - hh); }
          else { s1 = Math.min(r.w - ww, r.h - hh); s2 = Math.max(r.w - ww, r.h - hh); }
          if (!best || s1 < best.s1 || (s1 === best.s1 && s2 < best.s2)) best = {ch, r, w, h, rot, s1, s2};
        }
      }
      if (!best) {
        const op = opsDe(it).find(([w, h]) => w <= W && h <= H);
        if (!op) { erros.push(it); continue; }
        const ch = {livres:[{x:0, y:0, w:W + k, h:H + k}], pecas:[]}; chapas.push(ch);
        best = {ch, r:ch.livres[0], w:op[0], h:op[1], rot:op[2]};
      }
      const {ch, r, w, h, rot} = best, nd = {x:r.x, y:r.y, w:w + k, h:h + k};
      ch.pecas.push({...it, x:nd.x, y:nd.y, w, h, rot});
      const novos = [];
      for (const f of ch.livres) {
        if (nd.x >= f.x + f.w || nd.x + nd.w <= f.x || nd.y >= f.y + f.h || nd.y + nd.h <= f.y) { novos.push(f); continue; }
        if (nd.x > f.x) novos.push({x:f.x, y:f.y, w:nd.x - f.x, h:f.h});
        if (nd.x + nd.w < f.x + f.w) novos.push({x:nd.x + nd.w, y:f.y, w:f.x + f.w - nd.x - nd.w, h:f.h});
        if (nd.y > f.y) novos.push({x:f.x, y:f.y, w:f.w, h:nd.y - f.y});
        if (nd.y + nd.h < f.y + f.h) novos.push({x:f.x, y:nd.y + nd.h, w:f.w, h:f.y + f.h - nd.y - nd.h});
      }
      ch.livres = novos.filter((a, i) => !novos.some((b, j) => j !== i && a.x >= b.x && a.y >= b.y && a.x + a.w <= b.x + b.w && a.y + a.h <= b.y + b.h && (j < i || a.w !== b.w || a.h !== b.h || a.x !== b.x || a.y !== b.y)));
    }
  } else {
    for (const it of ord) {
      const ops = opsDe(it);
      let best = null;
      for (const ch of chapas) for (let i = 0; i < ch.livres.length; i++) {
        const r = ch.livres[i];
        for (const [w, h, rot] of ops) if (w <= r.w && h <= r.h) {
          const s = regra === 'curto' ? Math.min(r.w - w, r.h - h) * 1e6 + (r.w * r.h - w * h) : regra === 'longo' ? Math.max(r.w - w, r.h - h) * 1e6 + (r.w * r.h - w * h) : r.w * r.h - w * h;
          if (!best || s < best.s) best = {ch, i, w, h, rot, s};
        }
      }
      if (!best) {
        const op = ops.find(([w, h]) => w <= W && h <= H);
        if (!op) { erros.push(it); continue; }
        const ch = {livres:[{x:0, y:0, w:W, h:H}], pecas:[]};
        chapas.push(ch);
        best = {ch, i:0, w:op[0], h:op[1], rot:op[2]};
      }
      const {ch, i, w, h, rot} = best, r = ch.livres[i];
      ch.livres.splice(i, 1);
      ch.pecas.push({...it, x:r.x, y:r.y, w, h, rot});
      const pw = w + k, ph = h + k, rw = r.w - pw, bh = r.h - ph;
      const horiz = corte === 'comprimento' ? true : corte === 'largura' ? false : corte === 'maior' ? rw >= bh : rw < bh;
      const novos = horiz
        ? [{x:r.x, y:r.y + ph, w:r.w, h:bh}, {x:r.x + pw, y:r.y, w:rw, h:h}]
        : [{x:r.x + pw, y:r.y, w:rw, h:r.h}, {x:r.x, y:r.y + ph, w:w, h:bh}];
      for (const n of novos) if (n.w > 0 && n.h > 0) ch.livres.push(n);
    }
  }
  chapas.forEach(ch => ch.uso = ch.pecas.reduce((s, p) => s + p.w * p.h, 0) / (cfg.chapaC * cfg.chapaL));
  return {chapas, erros};
}
function refilos(cfg) {
  const o = cfg.refiloOperador;
  return {sup:o === 'nenhum' ? 0 : cfg.refiloSup, esq:o === 'nenhum' ? 0 : cfg.refiloEsq, inf:o === '4bordas' ? cfg.refiloInf : 0, dir:o === '4bordas' ? cfg.refiloDir : 0};
}
const espDe = mat => parseInt((mat || '').split(' ')[1], 10) || 0;
function modoCorte(mat, cfg) {
  if (cfg.otimizacao === 'cnc') return 'cnc';
  if (cfg.otimizacao === 'cnc18' && espDe(mat) === 18) return 'cnc';
  return 'guilhotina';
}

/* ---------- cálculo geral ---------- */
const corDe = mat => mat.split(' ').slice(2).join(' ');
const baseDe = mat => mat.split(' ').slice(0, 2).join(' ');
function precoChapa(mat, cfg) {
  let pu = cfg.precos[baseDe(mat)] || 0;
  if (CORES[corDe(mat)]?.madeira) pu *= 1 + cfg.acrMadeirado / 100;
  return pu;
}
function precoFita(cor, cfg) { return cfg.precoFita * (CORES[cor]?.madeira ? 1 + cfg.acrMadeirado / 100 : 1); }

function corteDe(pc, cfg) {
  const dc = cfg.descontoFita === 'descontar' && pc.fita ? (pc.espFitaP ?? cfg.espFita) : 0;
  return {c:Math.round((pc.c - (pc.fita ? pc.fita.l : 0) * dc) * 10) / 10, l:Math.round((pc.l - (pc.fita ? pc.fita.c : 0) * dc) * 10) / 10, cF:pc.c, lF:pc.l};
}
let cache = null;
function itemCorte(pc, cfg) { return {modId:pc.modId, parafusos:pc.parafusos, nome:pc.nome, mod:pc.mod, amb:pc.amb, c:pc.c, l:pc.l, fita:pc.fita, mat:pc.mat, furo:pc.furo, rasgo:pc.rasgo, rebaixo:pc.rebaixo, rebaixoGav:pc.rebaixoGav, efR:pc.efR, recorteL:pc.recorteL, semFuro:pc.semFuro, semFuros:pc.semFuros, mx:pc.mx, pinos:pc.pinos, espFitaP:pc.espFitaP, marcDob:pc.marcDob, marcCorr:pc.marcCorr, corrLen:pc.corrLen, ...corteDe(pc, cfg)}; }
function planoDoModulo(m) {
  const cfg = db.cfg, r = gerarModulo(m, cfg), gmap = {};
  r.pecas.forEach(pc => { pc.amb = ambAtual()?.nome || ''; (gmap[pc.mat] ??= {mat:pc.mat, itens:[]}); for (let i = 0; i < pc.q; i++) gmap[pc.mat].itens.push(itemCorte(pc, cfg)); });
  return Object.values(gmap).sort((a, b) => b.itens.length - a.itens.length).map(g => { const cor = corDe(g.mat), girar = cfg.girar && !CORES[cor]?.madeira, modo = modoCorte(g.mat, cfg); return {...g, cor, girar, modo, ...empacotar(g.itens, cfg, girar, modo)}; });
}
function calcular() {
  if (cache) return cache;
  const p = projAtual(), cfg = db.cfg;
  const pecas = [], avisos = [], porMod = {};
  const ferr = {dob:0, dob90:0, corr:0, pux:0, pit:0, kitCorrer:0, pist:0, cab:0};
  const todos = p.ambientes.flatMap(a => a.modulos.map(m => ({m, a})));
  todos.forEach(({m, a}) => {
    const r = gerarModulo(m, cfg);
    r.pecas.forEach(x => { x.modId = m.id; x.amb = a.nome; });
    pecas.push(...r.pecas); avisos.push(...r.avisos);
    ferr.dob += r.ferr.dob; ferr.corr += r.ferr.corr; ferr.pux += r.ferr.pux; ferr.pit += r.ferr.pit || 0; ferr.kitCorrer += r.ferr.kitCorrer || 0; ferr.dob90 += r.ferr.dob90 || 0; ferr.pist += r.ferr.pist || 0; ferr.cab += r.ferr.cab || 0;
    porMod[m.id] = r;
  });
  const gmap = {};
  pecas.forEach(pc => {
    (gmap[pc.mat] ??= {mat:pc.mat, itens:[]});
    for (let i = 0; i < pc.q; i++) gmap[pc.mat].itens.push(itemCorte(pc, cfg));
  });
  const grupos = Object.values(gmap).sort((a, b) => b.itens.length - a.itens.length).map(g => {
    const cor = corDe(g.mat);
    const girar = cfg.girar && !CORES[cor]?.madeira, modo = modoCorte(g.mat, cfg);
    return {...g, cor, girar, modo, ...empacotar(g.itens, cfg, girar, modo)};
  });
  grupos.forEach(g => g.erros.forEach(e => avisos.push(`${e.mod}: peça “${e.nome}” ${e.c}×${e.l} mm não cabe na chapa.`)));
  const fita = {};
  pecas.forEach(pc => {
    if (!pc.fita) return;
    const mts = pc.q * (pc.fita.c * pc.c + pc.fita.l * pc.l) / 1000;
    if (mts > 0) fita[pc.fita.cor] = (fita[pc.fita.cor] || 0) + mts;
  });

  const linhas = []; let mat = 0;
  grupos.forEach(g => {
    const pu = precoChapa(g.mat, cfg);
    const m2 = cfg.unidadeChapa === 'm2';
    const qtd = m2 ? g.chapas.reduce((s, c) => s + c.uso, 0) * 1.1 : g.chapas.length;
    const v = qtd * pu; mat += v;
    linhas.push({rot:g.mat, det:m2 ? `${fmtN(qtd * cfg.chapaC * cfg.chapaL / 1e6, 2)} m² (${fmtN(qtd, 2)} chapa) × ${fmtR(pu)} por chapa` : `${qtd} chapa(s) × ${fmtR(pu)}`, v});
  });
  Object.entries(fita).forEach(([cor, m]) => {
    const mm = m * 1.1, pu = precoFita(cor, cfg), rolos = cfg.rolo > 0 ? Math.ceil(mm / cfg.rolo) : 0;
    const v = (rolos ? rolos * cfg.rolo : mm) * pu; mat += v;
    linhas.push({rot:`Fita de borda ${cor}`, det:rolos ? `${plural(rolos, 'rolo')} de ${fmtN(cfg.rolo)} m (usa ${fmtN(mm, 1)} m com 10% de perda) × ${fmtR(pu)}/m` : `${fmtN(mm, 1)} m, com 10% de perda`, v});
  });
  const pc = cfg.precificacaoCorte;
  if (pc !== 'nenhum') {
    const nPecas = grupos.reduce((s, g) => s + g.chapas.reduce((a, ch) => a + ch.pecas.length, 0), 0);
    const nCh = grupos.reduce((s, g) => s + g.chapas.length, 0);
    const metros = grupos.reduce((s, g) => s + g.chapas.reduce((a, ch) => a + ch.pecas.reduce((b, p) => b + (p.w + p.h) / 1000, 0), 0), 0);
    const [q, pu, un] = pc === 'pecas' ? [nPecas, cfg.precoCortePeca, 'peças'] : pc === 'metros' ? [metros, cfg.precoCorteMetro, 'm de corte'] : [nCh, cfg.precoCorteChapa, 'chapas'];
    if (pu > 0 && q > 0) { const v = q * pu; mat += v; linhas.push({rot:'Serviço de corte', det:`${fmtN(q, pc === 'metros' ? 1 : 0)} ${un} × ${fmtR(pu)}`, v}); }
  }
  const nMod = todos.filter(({m}) => kindDe(m.tipo) === 'caixa').length;
  [
    ['Dobradiças com amortecedor', ferr.dob, cfg.precoDobradica, 'un'],
    ['Dobradiças 90° (canto reto)', ferr.dob90, cfg.precoDob90, 'un'],
    ['Corrediças telescópicas (par)', ferr.corr, cfg.precoCorredica, 'pares'],
    ['Puxadores', ferr.pux, cfg.precoPuxador, 'un'],
    ['Suportes de prateleira (pitão)', ferr.pit, cfg.precoPitao, 'un'],
    ['Kit de porta de correr (trilhos e roldanas)', ferr.kitCorrer, cfg.precoKitCorrer, 'kit(s)'],
    ['Pistões para porta báscula', ferr.pist, cfg.precoPistao, 'un'],
    ['Cabideiros (tubo e suportes)', ferr.cab, cfg.precoCabideiro, 'un'],
    ['Parafusos, cavilhas e cola', nMod, cfg.kitModulo, 'módulo(s)'],
  ].forEach(([rot, q, pu, un]) => { if (q > 0) { const v = q * pu; mat += v; linhas.push({rot, det:`${q} ${un} × ${fmtR(pu)}`, v}); } });
  const mo = mat * cfg.maoObra / 100;
  const custo = mat + mo + (+cfg.instalacao || 0);
  const lucro = custo * cfg.margem / 100;
  const semImp = custo + lucro;
  const total = cfg.impostos < 95 ? semImp / (1 - cfg.impostos / 100) : semImp;
  const imp = total - semImp;

  const area = cfg.chapaC * cfg.chapaL;
  const peso = {}; let somaPeso = 0;
  todos.forEach(({m}) => {
    const r = porMod[m.id];
    let w = r.pecas.reduce((s, pc) => s + pc.q * pc.c * pc.l / area * precoChapa(pc.mat, cfg)
      + (pc.fita ? pc.q * (pc.fita.c * pc.c + pc.fita.l * pc.l) / 1000 * precoFita(pc.fita.cor, cfg) : 0), 0);
    w += r.ferr.dob * cfg.precoDobradica + (r.ferr.dob90 || 0) * cfg.precoDob90 + r.ferr.corr * cfg.precoCorredica + r.ferr.pux * cfg.precoPuxador + (r.ferr.pist || 0) * cfg.precoPistao + (r.ferr.cab || 0) * cfg.precoCabideiro + (r.ferr.pit || 0) * cfg.precoPitao + (r.ferr.kitCorrer || 0) * cfg.precoKitCorrer + (kindDe(m.tipo) === 'caixa' ? cfg.kitModulo : 0);
    peso[m.id] = w; somaPeso += w;
  });
  const valorMod = {};
  todos.forEach(({m}) => valorMod[m.id] = somaPeso ? total * peso[m.id] / somaPeso : 0);

  const nChapas = grupos.filter(g => g.mat.startsWith('MDF')).reduce((s, g) => s + g.chapas.length, 0);
  cache = {pecas, avisos, ferr, grupos, fita, porMod, valorMod, nChapas, todos,
    orc:{linhas, mat, mo, custo, lucro, semImp, imp, total}};
  return cache;
}
function mudou() { cache = null; const p = projAtual(); if (p) p.mod = Date.now(); salvar(); renderTudo(); }
function mudouCfg() { cache = null; salvar(); renderTudo(); }

/* ---------- ícones ---------- */
const IC = {
  dup:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="8" y="8" width="12" height="12" rx="1.5"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
  del:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  mais:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  pdf:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>',
  pontos:'<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg>',
  abrir:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/></svg>',
  lapis:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
  inicio:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/></svg>',
  prefs:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 6.5a4 4 0 0 0-5.3 5.3L3.5 17.5 6.5 20.5l5.7-5.7a4 4 0 0 0 5.3-5.3l-2.4 2.4-2.6-.5-.5-2.6z"/></svg>',
  estoque:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 7h18v4H3zM5 11v9h14v-9M10 15h4"/></svg>',
  precos:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 3v18M16.5 7.5c0-1.7-2-3-4.5-3s-4.5 1.3-4.5 3S9.5 10.4 12 11s4.5 1.5 4.5 3.5-2 3.5-4.5 3.5-4.5-1.4-4.5-3.2"/></svg>',
  etiqueta:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.4"/></svg>',
};
const CAIXA_VAZIA = '<svg viewBox="0 0 160 100" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true"><path d="M50 38l30-14 30 14v28L80 80 50 66z" opacity=".6"/><path d="M50 38l30 14 30-14M80 52v28" opacity=".6"/></svg>';
function iconeTipo(tipo) {
  const d = {
    balcao:'<rect x="6" y="18" width="32" height="20"/><path d="M22 18v20M18 27v3M26 27v3"/><path d="M4 18h36" stroke-width="2.4"/>',
    mesaEscritorio:'<path d="M4 16l26-6 10 4-26 6z"/><path d="M4 16v18M14 20v18M40 14v16M30 10v4" opacity=".9"/><path d="M14 20l26-6"/>',
    mesaL:'<path d="M4 16l18-6 18 6-10 4-8-3-8 3z"/><path d="M4 16v16M12 19v15M40 22v12M22 10v3"/>',
    camaSolteiro:'<path d="M8 22l14-8 16 8-14 8z"/><path d="M8 22v8l16 8v-8M38 22v8l-14 8"/><path d="M15 18l16 8" opacity=".6"/>',
    camaCasal:'<path d="M5 22l17-9 18 9-17 9z"/><path d="M5 22v8l18 9v-8M40 22v8l-17 9"/><path d="M13 17l18 9M14 26l17-9" opacity=".6"/>',
    balcaoCantoReto:'<rect x="5" y="18" width="34" height="20"/><path d="M27 18v20"/><path d="M3 18h38" stroke-width="2.4"/><path d="M27 18l6-4h8" opacity=".5"/>',
    balcaoCantoL:'<path d="M4 20l14-6 22 8-14 6z"/><path d="M4 20v12l22 8V26M40 22v10l-14 8"/>',
    balcaoRod:'<rect x="6" y="14" width="32" height="20"/><path d="M22 14v20M18 23v3M26 23v3"/><path d="M4 14h36" stroke-width="2.4"/><rect x="8" y="34" width="28" height="5" fill="currentColor" opacity=".35"/>',
    balcaoCantoRetoRod:'<rect x="5" y="14" width="34" height="20"/><path d="M27 14v20"/><path d="M3 14h38" stroke-width="2.4"/><rect x="7" y="34" width="30" height="5" fill="currentColor" opacity=".35"/>',
    balcaoCantoLRod:'<path d="M4 16l14-6 22 8-14 6z"/><path d="M4 16v12l22 8V22M40 18v10l-14 8"/><path d="M6 30l20 8 12-7" stroke-width="3" opacity=".4"/>',
    balcaoGav:'<rect x="6" y="18" width="32" height="20"/><path d="M6 24h32M22 24v14M19 21h6M18 30v3M26 30v3"/>',
    gaveteiro:'<rect x="11" y="10" width="22" height="28"/><path d="M11 19h22M11 28h22M19 14h6M19 23h6M19 32h6"/>',
    aereo:'<rect x="6" y="8" width="32" height="18"/><path d="M22 8v18M18 20v3M26 20v3"/>',
    nicho:'<rect x="10" y="6" width="24" height="34"/><path d="M10 14h24M10 22h24M10 30h24"/>',
    nichoQuadrado:'<rect x="10" y="10" width="24" height="24"/><rect x="14" y="14" width="16" height="16" opacity=".5"/>',
    nichoRet:'<rect x="4" y="14" width="36" height="18"/><rect x="8" y="18" width="28" height="10" opacity=".5"/>',
    nichoKit3:'<rect x="4" y="24" width="36" height="16"/><rect x="7" y="6" width="13" height="13"/><rect x="24" y="6" width="13" height="13"/>',
    nichoKitQuad:'<rect x="3" y="22" width="18" height="18"/><rect x="24" y="16" width="15" height="15"/><rect x="10" y="4" width="12" height="12"/>',
    nichoEscada:'<rect x="4" y="30" width="24" height="10"/><rect x="16" y="19" width="24" height="10"/><rect x="6" y="8" width="24" height="10"/>',
    nichoDivisoria:'<rect x="4" y="12" width="36" height="22"/><path d="M18 12v22M18 23h22"/>',
    nichoCasinha:'<path d="M8 40V20l14-14 14 14v20z"/><path d="M12 36V22l10-10 10 10v14z" opacity=".5"/>',
    nichoHex:'<path d="M13 8h18l9 15-9 15H13L4 23z"/><path d="M15 12h14l7 11-7 11H15L8 23z" opacity=".5"/>',
    nichoLosango:'<path d="M22 4l18 19-18 19L4 23z"/><path d="M22 10l12 13-12 13-12-13z" opacity=".5"/>',
    nichoZig:'<path d="M4 40h30M10 29h30M4 18h30M10 7h30M12 18v11M30 18v11M12 7v11M30 7v11M12 29v11M30 29v11"/>',
    nichoSobrepor:'<rect x="8" y="12" width="28" height="20"/><rect x="11" y="15" width="22" height="14" fill="currentColor" opacity=".18"/>',
    roupeiro:'<rect x="8" y="4" width="28" height="36"/><path d="M22 4v28M8 32h28M8 36h28M19 18v4M25 18v4"/>',
    roupeiro:'<rect x="10" y="4" width="22" height="36"/><path d="M21 4v36M18 20v4M24 20v4"/><path d="M34 16l4-2 2 4-4 2z" opacity=".7"/>',
    armGiroCantoReto:'<rect x="10" y="4" width="22" height="36"/><path d="M18 4v36"/><path d="M18 4l-6-3" opacity=".5"/><path d="M34 16l4-2 2 4-4 2z" opacity=".7"/>',
    armGiroCantoL:'<path d="M8 8l10-4v36l-10 4z"/><path d="M18 4h16v36H18"/><path d="M26 4v36"/>',
    armCorrer:'<rect x="8" y="4" width="26" height="36"/><path d="M8 7h26M8 37h26"/><rect x="10" y="8" width="13" height="28" opacity=".6"/><rect x="19" y="8" width="13" height="28" fill="none"/>',
    armCorrerCantoReto:'<rect x="8" y="4" width="28" height="36"/><path d="M8 7h28M8 37h28M16 4v36"/><rect x="18" y="8" width="10" height="28" opacity=".6"/>',
    armCorrerDominus:'<rect x="10" y="6" width="24" height="34"/><path d="M6 4h32" stroke-width="2.4"/><rect x="8" y="6" width="14" height="34" fill="none"/><rect x="20" y="6" width="14" height="34" fill="none"/>',
    aereoNicho:'<path d="M10 12l8-4h18v18l-8 4H10z"/><path d="M10 12h18v18M28 12l8-4"/>',
    aereoCantoL:'<path d="M4 16l14-6 22 8-14 6z"/><path d="M4 16v12l22 10V24M40 18v12l-14 8"/><path d="M18 10v12"/>',
    aereoCantoReto:'<rect x="5" y="12" width="34" height="18"/><path d="M27 12v18"/><path d="M27 12l6-4h10v18l-4 4" opacity=".5"/>',
    nicho3:'<path d="M10 12v18h22V12M10 30l6-4h22v-14M32 12l6-4"/>',
    microondas:'<rect x="6" y="10" width="32" height="22"/><rect x="9" y="13" width="20" height="16"/><path d="M33 15v12"/>',
    despenseiro:'<rect x="11" y="4" width="22" height="36"/><path d="M22 4v36M19 20v4M25 20v4"/>',
    painel:'<path d="M8 12l26-3v24l-25 3z"/>',
    cabLisa:'<path d="M8 12l26-3v24l-25 3z"/>',
    painelRipaUsinada:'<path d="M8 12l26-3v24l-25 3z"/><path d="M11 11.7v23.9M14 11.3v24M17 11v24M20 10.6v24M23 10.3v24M26 10v24M29 9.6v24M32 9.3v24" stroke-width=".9"/>',
    cabRipaUsinada:'<path d="M8 12l26-3v24l-25 3z"/><path d="M11 11.7v23.9M14 11.3v24M17 11v24M20 10.6v24M23 10.3v24M26 10v24M29 9.6v24M32 9.3v24" stroke-width=".9"/>',
    painelFrisosH:'<path d="M8 12l26-3v24l-25 3z"/><path d="M8 16l26-3M8 20l26-3"/>',
    cabFrisosH:'<path d="M8 12l26-3v24l-25 3z"/><path d="M8 16l26-3M8 20l26-3"/>',
    painelRipaLarga:'<path d="M8 12l26-3v24l-25 3z"/><path d="M13 11.4v24M18 10.8v24M23 10.2v24M28 9.6v24"/>',
    cabRipaLarga:'<path d="M8 12l26-3v24l-25 3z"/><path d="M13 11.4v24M18 10.8v24M23 10.2v24M28 9.6v24"/>',
    torre:'<rect x="13" y="3" width="18" height="38"/><path d="M13 14h18M13 23h18M13 30h18"/><rect x="16" y="16" width="12" height="5"/><rect x="16" y="24.5" width="12" height="4"/>',
    torreGeladeira:'<path d="M12 41V4h20v37M12 4h20M12 13h20M15 41V13M29 41V13" stroke-width="1.6"/>',
    avDivDeitada:'<rect x="7" y="8" width="30" height="28" opacity=".5"/><path d="M7 22h30" stroke-width="2.6"/>',
    avBase:'<path d="M4 22l14-8h22l-14 8z"/><path d="M13 17h22M8 19.5h22" opacity=".7"/><path d="M4 22v4h22v-4M26 26l14-8v-4"/>',
    avTamburato:'<path d="M4 18l12-7h24l-12 7z"/><path d="M4 18v4h24v-4M28 22l12-7v-4"/><path d="M14 30l6-4h14l-6 4z" opacity=".6"/>',
    avArmSimples:'<rect x="7" y="8" width="30" height="28"/><rect x="11" y="12" width="22" height="20" opacity=".5"/><path d="M11 18h22M11 26h22"/>',
    avArmCaixa:'<rect x="7" y="8" width="30" height="28"/><path d="M7 8l4 3h22l4-3M11 11v22h22V11M7 36l4-3M37 36l-4-3"/>',
    avSapateira:'<path d="M5 26l12-6h22l-12 6z"/><path d="M5 26v3h22v-3M27 29l12-6v-3"/>',
    avGavSapateira:'<path d="M8 18h28v14H8z"/><path d="M8 18l5-6h26l-3 6M36 32l3-4V12" opacity=".6"/>',
    avGaveta:'<path d="M8 18h28v14H8z"/><path d="M8 18l5-6h26l-3 6M36 32l3-4V12" opacity=".6"/><path d="M19 25h6"/>',
    gavAluminio:'<path d="M8 18h28v14H8z"/><path d="M8 18l5-6h26l-3 6M36 32l3-4V12" opacity=".6"/><path d="M10 20h24v10H10z" opacity=".5"/>',
    gavProvencal:'<path d="M8 18h28v14H8z"/><path d="M8 18l5-6h26l-3 6M36 32l3-4V12" opacity=".6"/><rect x="12" y="21" width="20" height="8"/>',
    gavProvUsinado:'<path d="M8 18h28v14H8z"/><path d="M8 18l5-6h26l-3 6M36 32l3-4V12" opacity=".6"/><rect x="12" y="21" width="20" height="8" stroke-dasharray="2 1.5"/>',
    gavVeneziana:'<path d="M8 18h28v14H8z"/><path d="M8 18l5-6h26l-3 6M36 32l3-4V12" opacity=".6"/><path d="M14 21v8M18 21v8M22 21v8M26 21v8M30 21v8"/>',
    gavPalha:'<path d="M8 18h28v14H8z"/><path d="M8 18l5-6h26l-3 6M36 32l3-4V12" opacity=".6"/><rect x="12" y="21" width="20" height="8" stroke-dasharray="1 1"/>',
    gavRipaLarga:'<path d="M8 18h28v14H8z"/><path d="M8 18l5-6h26l-3 6M36 32l3-4V12" opacity=".6"/><path d="M15 18v14M22 18v14M29 18v14"/>',
    gavRipaUsinada:'<path d="M8 18h28v14H8z"/><path d="M8 18l5-6h26l-3 6M36 32l3-4V12" opacity=".6"/><path d="M12 18v14M15 18v14M18 18v14M21 18v14M24 18v14M27 18v14M30 18v14M33 18v14" stroke-width=".9"/>',
    avTempero:'<rect x="15" y="5" width="12" height="34"/><path d="M27 5l6 3v34l-6-3M15 15h12M15 25h12"/>',
    avTemperoInv:'<path d="M10 10h20v6H10zM10 30h20v6H10zM18 16v14"/>',
    avFundo:'<path d="M12 6l20 3v30l-20-3z"/>',
    avPorta:'<rect x="13" y="5" width="18" height="34"/><path d="M27 20v5"/>',
    portaGiroVeneziana:'<rect x="13" y="5" width="18" height="34"/><path d="M17 10v24M20 10v24M23 10v24M26 10v24"/>',
    portaGiroPalha:'<rect x="13" y="5" width="18" height="34"/><rect x="17" y="9" width="10" height="26" stroke-dasharray="1 1"/>',
    portaGiroProvUsinado:'<rect x="13" y="5" width="18" height="34"/><rect x="17" y="9" width="10" height="26" stroke-dasharray="2 1.5"/>',
    portaGiroAluminio:'<rect x="13" y="5" width="18" height="34"/><rect x="15" y="7" width="14" height="30" opacity=".5"/>',
    portaGiroRipaUsinada:'<rect x="13" y="5" width="18" height="34"/><path d="M15 5v34M17 5v34M19 5v34M21 5v34M23 5v34M25 5v34M27 5v34M29 5v34" stroke-width=".8"/>',
    portaGiroRipaLarga:'<rect x="13" y="5" width="18" height="34"/><path d="M17.5 5v34M22 5v34M26.5 5v34"/>',
    portaGiroProvencal:'<rect x="13" y="5" width="18" height="34"/><rect x="17" y="9" width="10" height="26"/>',
    portaBascMdf:'<rect x="5" y="14" width="34" height="16"/><path d="M19 26h6"/>',
    portaBascVeneziana:'<rect x="5" y="14" width="34" height="16"/><path d="M10 17v10M14 17v10M18 17v10M22 17v10M26 17v10M30 17v10M34 17v10"/>',
    portaBascPalha:'<rect x="5" y="14" width="34" height="16"/><rect x="9" y="17" width="26" height="10" stroke-dasharray="1 1"/>',
    portaBascProvUsinado:'<rect x="5" y="14" width="34" height="16"/><rect x="9" y="17" width="26" height="10" stroke-dasharray="2 1.5"/>',
    portaBascRipaUsinada:'<rect x="5" y="14" width="34" height="16"/><path d="M8 14v16M11 14v16M14 14v16M17 14v16M20 14v16M23 14v16M26 14v16M29 14v16M32 14v16M35 14v16" stroke-width=".8"/>',
    portaBascRipaLarga:'<rect x="5" y="14" width="34" height="16"/><path d="M12 14v16M19 14v16M26 14v16M33 14v16"/>',
    portaBascAluminio:'<rect x="5" y="14" width="34" height="16"/><rect x="7" y="16" width="30" height="12" opacity=".5"/>',
    portaBascProvencal:'<rect x="5" y="14" width="34" height="16"/><rect x="9" y="17" width="26" height="10"/>',
    portaDeslSobrepor:'<path d="M6 8h32M6 38h32" stroke-width="2.2"/><rect x="10" y="10" width="14" height="26"/><rect x="20" y="11" width="14" height="26" opacity=".6"/>',
    portaDeslSimples:'<path d="M6 8h32M6 38h32"/><rect x="12" y="9" width="16" height="28"/>',
    portaDeslSuspensa:'<path d="M6 6h32" stroke-width="2.4"/><rect x="12" y="8" width="16" height="30"/><path d="M15 6v2M25 6v2"/>',
    avLateral:'<path d="M14 6h8v32h-8z"/><path d="M22 6l6 3v32l-6-3" opacity=".5"/>',
    avPrateleira:'<path d="M6 20h32v5H6z"/><path d="M6 20l5-4h32l-5 4" opacity=".5"/>',
    avTampo:'<path d="M4 18l8-6h28l-8 6z"/><path d="M4 18h28v3H4zM8 21v15M30 21v15"/>',
    avGaveta:'<rect x="8" y="16" width="28" height="12"/><path d="M19 22h6M10 16l4-6h24l-2 6" />',
  }[tipo] || '<rect x="8" y="8" width="28" height="28"/>';
  return `<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">${d}</svg>`;
}

/* ---------- navegação ---------- */
const MENU = [
  ['inicio', 'Início', IC.inicio],
  ['prefs', 'Preferências de construção', IC.prefs],
  ['estoque', 'Meu estoque', IC.estoque],
  ['precos', 'Precificação', IC.precos],
  ['etiqueta', 'Personalizar etiqueta', IC.etiqueta],
];
let vista = 'inicio', abaAtual = 'projeto';
function htmlMenu() {
  return MENU.map(([v, r, ic]) => `<button data-v="${v}" aria-current="${vista === v || (v === 'inicio' && vista === 'proj')}">${ic}${r}</button>`).join('');
}
function ligarMenu(el) { el.querySelectorAll('[data-v]').forEach(b => b.addEventListener('click', () => { fecharSheet(); irPara(b.dataset.v); })); }
function irPara(v) {
  if (vista === 'proj' && v !== 'proj') atualizarThumb();
  vista = v;
  document.body.classList.toggle('em-projeto', v === 'proj');
  document.querySelectorAll('main>section').forEach(s => {
    s.hidden = v === 'proj' ? s.id !== 'tab-' + abaAtual : s.id !== 'v-' + v;
  });
  window.scrollTo(0, 0);
  renderTudo();
}
function abrirProjeto(id) { db.atual = id; cache = null; abaAtual = 'projeto'; salvar(); irPara('proj'); }
function irAba(t) {
  if ((t === 'orcamento' || t === '3d') && !CE.libera(t === '3d' ? 'A visualização 3D' : 'O orçamento')) return;
  abaAtual = t;
  document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === t));
  irPara('proj');
}
document.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => irAba(b.dataset.tab)));
$('#btnVoltar').addEventListener('click', () => irPara('inicio'));
$('#btnMenu').addEventListener('click', () => { const s = abrirSheet(`<h2>Menu</h2><nav class="menu" style="padding:0">${htmlMenu()}</nav>`); ligarMenu(s); });
$('#btnNovoTopo').addEventListener('click', criarProjeto);

function renderTudo() {
  setTimeout(() => renderPainelCl(), 0);
  const emProj = vista === 'proj';
  const p = projAtual();
  $('#menuLat').innerHTML = htmlMenu(); ligarMenu($('#menuLat'));
  $('#latEmpresa').textContent = db.cfg.empresa || 'Corte Exato';
  $('#btnVoltar').hidden = !emProj;
  $('#btnMenu').hidden = emProj;
  $('#btnNovoTopo').hidden = vista !== 'inicio';
  $('#topSub').textContent = emProj ? (p.cliente || 'Sem cliente') : (db.cfg.empresa || 'Corte Exato');
  $('#topTitulo').textContent = emProj ? (p.nome || 'Sem nome') : (MENU.find(m => m[0] === vista)?.[1] || '');
  if (vista === 'inicio') renderInicio();
  if (vista === 'prefs') renderPrefs();
  if (vista === 'estoque') renderEstoque();
  if (vista === 'precos') renderPrecos();
  if (vista === 'etiqueta') renderEtiqueta();
  if (emProj) {
    if (abaAtual === 'projeto') renderProjeto();
    if (abaAtual === '3d') montarCena();
    if (abaAtual === 'pecas') renderPecas();
    if (abaAtual === 'corte') renderCorte();
    if (abaAtual === 'orcamento') renderOrc();
  }
}

/* ---------- Início: meus projetos ---------- */
let busca = '', ordem = 'recentes';
function fmtData(t) {
  const s = new Date(t).toLocaleString('pt-BR', {weekday:'short', day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit'});
  return s.charAt(0).toUpperCase() + s.slice(1).replace('.,', '').replace(',', '');
}
const NP_OPCOES = [
  ['modulos', 'Iniciar na Criação dos Módulos', 'Comece com módulos customizados para gerar o orçamento e lista de peças.'],
  ['pecas', 'Criar Lista de Peças Avulsas', 'Crie sua lista de peças avulsas para gerar o orçamento e plano de corte.'],
  ['ambiente', 'Iniciar pelo Ambiente 3D', 'Comece no ambiente 3D e adicione os módulos depois.'],
  ['importar', 'Importar Projeto (PDF/Imagem)', 'Importe um PDF ou imagem de projeto; o Claude extrai as principais informações e monta os módulos.'],
  ['pronto', 'Começar por um Ambiente Pronto', 'Cozinha, closet, quarto, banheiro ou escritório já montados no 3D, com módulos e decoração, para você ajustar.'],
];
const NP_SVG = {"pronto": "<svg viewBox=\"0 0 220 110\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linejoin=\"round\"><path d=\"M40 24l70 14v60L40 84zM110 38l70-14v60l-70 14\"/><rect x=\"52\" y=\"58\" width=\"18\" height=\"22\"/><rect x=\"74\" y=\"62\" width=\"18\" height=\"22\"/><rect x=\"118\" y=\"44\" width=\"20\" height=\"40\"/><path d=\"M150 60l18-4v10l-18 4z\" stroke=\"#3B4FE0\"/><circle cx=\"160\" cy=\"40\" r=\"6\" stroke=\"#3B4FE0\"/></svg>", "modulos": "<svg viewBox=\"0 0 220 110\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linejoin=\"round\"><path d=\"M40 30l100-14 50 12-100 16z\"/><path d=\"M40 30v52l50 14V44M190 28v50l-100 18\"/><path d=\"M140 16v52M150 32l40-6M150 48l40-6M150 64l40-6\" opacity=\".7\"/><path d=\"M50 38l70-10v50l-70 10z\" stroke-dasharray=\"4 3\" opacity=\".8\"/><circle cx=\"85\" cy=\"58\" r=\"8\"/><path d=\"M85 53v10M80 58h10\"/></svg>", "pecas": "<svg viewBox=\"0 0 220 110\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linejoin=\"round\"><path d=\"M60 62l60-34 60 22-60 34z\"/><path d=\"M60 62v6l60 22 60-34v-6\"/><path d=\"M75 48l55-30 50 18\" opacity=\".6\"/></svg>", "ambiente": "<svg viewBox=\"0 0 220 110\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linejoin=\"round\"><path d=\"M40 20l70 14v60L40 80zM110 34l70-14v60l-70 14\"/><path d=\"M40 80l70 14 70-14\" opacity=\".6\"/><path d=\"M100 62l10-4 10 4v10l-10 4-10-4z\"/><path d=\"M110 58V46M110 58l12 4M110 58l-12 4\" stroke=\"#3B4FE0\"/></svg>", "importar": "<svg viewBox=\"0 0 220 110\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linejoin=\"round\"><path d=\"M60 14h34l10 10v44H60z\"/><path d=\"M94 14v10h10M68 34h28M68 42h28M68 50h20\"/><rect x=\"128\" y=\"20\" width=\"40\" height=\"34\" rx=\"3\"/><path d=\"M132 48l10-12 8 8 6-6 8 10\"/><path d=\"M80 70l30 18 30-18-30-14z\"/><circle cx=\"110\" cy=\"66\" r=\"7\"/><path d=\"M110 61v10M105 66h10\" stroke=\"#3B4FE0\"/></svg>"};
let npEstado = null;
function criarProjeto() {
  if (db.projetos.length >= CE.limiteProjetos()) { CE.abrirPaywall(`Criar mais de ${CE.limiteProjetos()} projetos`); return; }
  npEstado = {op:'modulos', extra:false};
  const n = db.projetos.length + 1;
  const s = abrirSheet(`
    <h2 style="margin-top:4px">Iniciar Novo Projeto</h2>
    <label class="f"><span>Nome do Projeto*</span><input class="in" id="npNome" placeholder="Projeto sem nome #${n}"></label>
    <div class="np-ops" role="group" aria-label="Como começar">${NP_OPCOES.map(([k, t, d]) => `<button class="np-op" data-np="${k}" aria-pressed="${k === 'modulos'}">${NP_SVG[k]}<b>${t}</b><span>${d}</span></button>`).join('')}</div>
    <input type="file" id="npArquivo" accept="image/*,application/pdf" hidden>
    <div id="npArqInfo" class="muted small"></div>
    <h3 style="margin-top:18px">Informações do Cliente</h3>
    <div class="np-cli"><label class="f"><span>Nome do Cliente</span><input class="in" id="npCliente" placeholder="Digite o nome"></label>
      <button class="btn sec" id="npMais" aria-expanded="false">Completar Dados <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg></button></div>
    <div id="npExtra" hidden>
      <div class="g2"><label class="f"><span>Telefone</span><input class="in" id="npTel" inputmode="tel" placeholder="(87) 9…"></label><label class="f"><span>E-mail</span><input class="in" id="npEmail" type="email" placeholder="cliente@email.com"></label></div>
      <label class="f"><span>Endereço da obra</span><input class="in" id="npEnd" placeholder="Rua, número, bairro, cidade"></label>
      <label class="f"><span>Observações</span><input class="in" id="npObs" placeholder="Ex.: prazo, cores preferidas, medidas a conferir"></label>
    </div>
    <div class="acoes"><button class="btn" id="npIniciar">✓ Iniciar Projeto</button></div>`);
  $('#sheet').classList.add('larga');
  s.querySelectorAll('[data-np]').forEach(b => b.addEventListener('click', () => {
    const jaEra = npEstado.op === b.dataset.np;
    npEstado.op = b.dataset.np;
    s.querySelectorAll('[data-np]').forEach(x => x.setAttribute('aria-pressed', x === b));
    if (npEstado.op === 'importar' && !npEstado.arquivo) { $('#npArquivo').click(); return; }
    if (jaEra || npEstado.op !== 'importar') iniciarProjetoNovo(n);
  }));
  $('#npArquivo').addEventListener('change', e => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    npEstado.arquivo = f;
    $('#npArqInfo').textContent = `Arquivo: ${f.name}. ${temClaude() ? 'O Claude vai ler e montar os módulos ao iniciar.' : 'Conecte o Claude (botão Claude no topo) para extrair os módulos.'}`;
  });
  $('#npMais').addEventListener('click', () => { const ex = $('#npExtra'); ex.hidden = !ex.hidden; $('#npMais').setAttribute('aria-expanded', !ex.hidden); });
  $('#npIniciar').addEventListener('click', () => iniciarProjetoNovo(n));
}
async function iniciarProjetoNovo(n) {
  const v = id => ($(id)?.value || '').trim();
  const p = novoProjeto(v('#npNome') || `Projeto sem nome #${n}`);
  p.cliente = v('#npCliente'); p.telefone = v('#npTel'); p.email = v('#npEmail'); p.endereco = v('#npEnd'); p.obs = v('#npObs');
  db.projetos.push(p);
  const op = npEstado.op, arq = npEstado.arquivo;
  fecharSheet();
  try { abrirProjeto(p.id); } catch (e) { console.error(e); db.atual = p.id; try { salvar(); irPara('proj'); } catch (e2) { console.error(e2); } }
  if (op === 'modulos' || op === 'pecas') { setTimeout(() => abrirTipos(null, op === 'pecas' ? 'avulsas' : ''), 30); return; }
  else if (op === 'ambiente') setTimeout(() => abrirAmb3D(), 30);
  else if (op === 'pronto') setTimeout(() => escolherAmbientePronto(p), 30);
  else if (op === 'importar') {
    if (!arq) { toast('Projeto criado. Escolha o arquivo para importar.'); return; }
    if (!temClaude()) { toast('Projeto criado. Conecte o Claude para extrair os módulos do arquivo.'); abrirPainelCl(); return; }
    importarArquivoCl(p, arq);
  }
}
async function imagemDoArquivo(f) {
  if (f.type !== 'application/pdf') return f;
  // PDF: desenha a primeira página com o pdf.js
  if (!window.pdfjsLib) await new Promise((ok, err) => { const sc = document.createElement('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js'; sc.onload = ok; sc.onerror = err; document.head.appendChild(sc); });
  window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  const pdf = await window.pdfjsLib.getDocument({data:await f.arrayBuffer()}).promise, pg = await pdf.getPage(1);
  const vp = pg.getViewport({scale:Math.min(2, 1600 / pg.getViewport({scale:1}).width)}), cv = document.createElement('canvas');
  cv.width = vp.width; cv.height = vp.height; await pg.render({canvasContext:cv.getContext('2d'), viewport:vp}).promise;
  return await new Promise(ok => cv.toBlob(ok, 'image/jpeg', 0.9));
}
async function importarArquivoCl(p, f) {
  abrirPainelCl();
  const msgs = chatDoProjeto();
  msgs.push({role:'user', content:`Importar projeto do arquivo "${f.name}"`});
  PCL.ocupado = true; renderPainelCl('Lendo o arquivo…');
  try {
    const img = await imagemDoArquivo(f);
    const pedido = `Este é um projeto de móveis planejados (desenho, planta, vista ou foto). Extraia os móveis e monte os módulos usando SOMENTE o catálogo abaixo. Use as cotas do desenho em mm; o que não estiver cotado, estime com medidas usuais e diga nas dicas.

Catálogo (tipo | nome | categoria | medidas padrão em mm | descrição):
${catalogoClaude()}
Cores: ${Object.keys(CORES).join(', ')}.

Responda SOMENTE com JSON: {"cliente":"(se aparecer)","ambientes":[{"nome":"...","modulos":[{"tipo":"<chave do catálogo>","nome":"...","L":0,"A":0,"P":0,"portas":0,"gav":0,"prat":0,"pos":"chao|parede","elev":0}]}],"resumo":"o que você entendeu do projeto, em 2 frases","dicas":["até 5 pontos para conferir na obra"]}
Regras: módulos com L largura, A altura, P profundidade; canto em L com L e L2; portas e peças avulsas com L altura e A largura; quebre vãos em módulos de até 1200 mm.`;
    let r;
    if (CL.sample) {
      const lim = CL.sample.limits ? await CL.sample.limits().catch(() => ({})) : {};
      if (!lim.images) throw Object.assign(new Error(''), {text:'Esta versão do Claude no app ainda não lê imagens. Descreva o projeto no painel que eu monto.'});
      r = await CL.sample.json(pedido, {images:[img], modelTier:'complex'});
    } else {
      const b64 = await new Promise(ok => { const fr = new FileReader(); fr.onload = () => ok(String(fr.result).split(',')[1]); fr.readAsDataURL(img); });
      const resp = await fetch('https://api.anthropic.com/v1/messages', {method:'POST', headers:{'content-type':'application/json', 'x-api-key':chaveApi(), 'anthropic-version':'2023-06-01', 'anthropic-dangerous-direct-browser-access':'true'},
        body:JSON.stringify({model:modeloApi(), max_tokens:4096, messages:[{role:'user', content:[{type:'image', source:{type:'base64', media_type:img.type || 'image/jpeg', data:b64}}, {type:'text', text:pedido}]}]})});
      if (!resp.ok) throw Object.assign(new Error(''), {text:`Erro da API (${resp.status}).`});
      const data = await resp.json(), txt = (data.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
      r = JSON.parse(txt.replace(/```json|```/g, '').trim());
    }
    const antes = JSON.stringify({ambientes:p.ambientes, ambAtual:p.ambAtual});
    const {p:tmp, ign} = importarPedido({...r, nome:p.nome});
    db.projetos.splice(db.projetos.indexOf(tmp), 1);
    p.ambientes = tmp.ambientes; p.ambAtual = tmp.ambAtual;
    if (!p.cliente && r && r.cliente) p.cliente = String(r.cliente).slice(0, 80);
    if (tmp.dicasClaude.length) p.dicasClaude = tmp.dicasClaude;
    const n = p.ambientes.reduce((s, a) => s + a.modulos.length, 0);
    msgs.push({role:'acao', content:`Importou ${plural(n, 'módulo')} em ${plural(p.ambientes.length, 'ambiente')}${ign ? ` (${ign} fora do catálogo)` : ''}`});
    msgs.push({role:'assistant', content:`${(r && r.resumo) || 'Projeto importado.'}${p.dicasClaude && p.dicasClaude.length ? '\n\nConfira: ' + p.dicasClaude.join(' ') : ''}\n\nRevise as medidas e me diga o que ajustar.`, desfazer:antes});
  } catch (e) {
    msgs.push({role:'assistant', content:(e && e.text) || 'Não consegui ler esse arquivo. Tente uma imagem mais nítida ou descreva o projeto aqui.'});
  }
  PCL.ocupado = false; mudou(); irPara('proj'); renderPainelCl();
}
function renderInicio() {
  const q = busca.trim().toLowerCase();
  let lista = db.projetos.filter(p => !q || (p.nome + ' ' + p.cliente + ' ' + p.ambientes.map(a => a.nome).join(' ')).toLowerCase().includes(q));
  lista.sort(ordem === 'recentes' ? (a, b) => b.mod - a.mod : ordem === 'antigos' ? (a, b) => a.mod - b.mod : (a, b) => (a.nome || '').localeCompare(b.nome || '', 'pt-BR'));
  const nome = (db.cfg.nomeUsuario || '').trim();
  const el = $('#v-inicio');
  el.innerHTML = `
    <h1>${nome ? `Olá, ${esc(nome)}!` : 'Olá!'}</h1>
    ${CL.nuvem === 'ok' ? '<p class="muted small" style="margin-top:-2px">Seus projetos estão salvos na sua conta e abrem em qualquer aparelho em que você entrar.</p>' : ''}
    ${CL.pend.length ? `<div class="card claude-box" style="margin:10px 0 4px"><h3 style="margin-top:0">Montados pelo Claude</h3>${CL.pend.map(pd => { const n = (Array.isArray(pd.ambientes) ? pd.ambientes : [{modulos:pd.modulos || []}]).reduce((s, a) => s + ((a && a.modulos) || []).length, 0); return `<div class="pedido-cl"><div class="txt"><b>${esc(pd.nome || 'Projeto do Claude')}</b><div class="muted small">${esc(pd.cliente || '')}${pd.cliente ? ' · ' : ''}${plural(n, 'módulo')}</div></div><button class="btn peq" data-pedido="${esc(pd.id)}">Abrir no Corte Exato</button></div>`; }).join('')}</div>` : ''}
    <div class="barra-proj">
      <h2>Meus projetos <span class="muted small" style="font-family:Barlow">${plural(db.projetos.length, 'projeto')}</span></h2>
      <select class="in" id="ordem" style="width:auto" aria-label="Ordenar">
        <option value="recentes" ${ordem === 'recentes' ? 'selected' : ''}>Mais recentes</option>
        <option value="antigos" ${ordem === 'antigos' ? 'selected' : ''}>Mais antigos</option>
        <option value="nome" ${ordem === 'nome' ? 'selected' : ''}>Nome (A–Z)</option>
      </select>
      <input class="in busca" id="busca" type="search" placeholder="Buscar projeto ou cliente" value="${esc(busca)}">
    </div>
    <div class="grade">
      <div class="pcard"><button class="novo-card" id="cardNovo">${IC.mais}Criar novo projeto</button></div>
      ${lista.map(p => `
        <div class="pcard">
          <button class="thumb" data-abrir="${p.id}" aria-label="Abrir ${esc(p.nome)}">${p.thumb ? `<img src="${p.thumb}" alt="">` : CAIXA_VAZIA}</button>
          <div class="meta">
            <div class="txt">
              <div class="cli ${p.cliente ? 'tem' : ''}">${esc(p.cliente || 'Sem cliente')}</div>
              <div class="nm">${esc(p.nome || 'Sem nome')}</div>
              <div class="dt">${plural(p.ambientes.length, 'ambiente')}, ${plural(nModulos(p), 'módulo')}</div>
              <div class="dt">${fmtData(p.mod)}</div>
            </div>
            <button class="mais" data-menu="${p.id}" aria-label="Opções de ${esc(p.nome)}">${IC.pontos}</button>
          </div>
        </div>`).join('')}
    </div>
    ${q && !lista.length ? '<div class="vazio" style="margin-top:14px">Nenhum projeto encontrado. Tente outro nome ou cliente.</div>' : ''}`;
  $('#cardNovo').addEventListener('click', criarProjeto);
  el.querySelectorAll('[data-pedido]').forEach(b => b.addEventListener('click', () => abrirPedido(b.dataset.pedido)));
  const bi = $('#busca');
  bi.addEventListener('input', () => { busca = bi.value; const pos = bi.selectionStart; renderInicio(); const n = $('#busca'); n.focus(); n.setSelectionRange(pos, pos); });
  $('#ordem').addEventListener('change', e => { ordem = e.target.value; renderInicio(); });
  el.querySelectorAll('[data-abrir]').forEach(b => b.addEventListener('click', () => abrirProjeto(b.dataset.abrir)));
  el.querySelectorAll('[data-menu]').forEach(b => b.addEventListener('click', () => menuProjeto(b.dataset.menu)));
}
let confirmaDel = null;
function menuProjeto(id) {
  const p = db.projetos.find(x => x.id === id);
  const s = abrirSheet(`<h2>${esc(p.nome || 'Sem nome')}</h2>
    <button class="opcao" data-op="abrir">${IC.abrir}Abrir projeto</button>
    <button class="opcao" data-op="ren"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/></svg>Renomear projeto</button>
    <button class="opcao" data-op="cli"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>${p.cliente ? `Cliente: ${esc(p.cliente)}` : 'Colocar nome do cliente'}</button>
    <div class="ren-proj" id="renProj" hidden>
      <label class="f"><span>Nome do projeto</span><input class="in" id="renNome" value="${esc(p.nome || '')}" maxlength="80"></label>
      <label class="f"><span>Cliente</span><input class="in" id="renCli" value="${esc(p.cliente || '')}" placeholder="Sem cliente" maxlength="80"></label>
      <div class="acoes"><button class="btn" id="renOk">Salvar</button><button class="btn sec" id="renCanc">Cancelar</button></div>
    </div>
    <button class="opcao" data-op="dup">${IC.dup}Duplicar projeto</button>
    <button class="opcao perigo" data-op="del">${IC.del}${confirmaDel === id ? 'Toque de novo para excluir de vez' : 'Excluir projeto'}</button>`);
  s.querySelector('[data-op="abrir"]').addEventListener('click', () => { fecharSheet(); abrirProjeto(id); });
  s.querySelector('[data-op="ren"]').addEventListener('click', () => { const f = s.querySelector('#renProj'); f.hidden = false; const i = s.querySelector('#renNome'); i.focus(); i.select(); });
  s.querySelector('[data-op="cli"]').addEventListener('click', () => { const f = s.querySelector('#renProj'); f.hidden = false; const i = s.querySelector('#renCli'); i.focus(); i.select(); });
  const salvaNome = () => { const nm = s.querySelector('#renNome').value.trim(); if (!nm) { toast('Digite um nome para o projeto'); s.querySelector('#renNome').focus(); return; } p.nome = nm; p.cliente = s.querySelector('#renCli').value.trim(); salvar(); fecharSheet(); renderInicio(); toast('Projeto atualizado'); };
  s.querySelector('#renOk').addEventListener('click', salvaNome);
  s.querySelector('#renCanc').addEventListener('click', () => { s.querySelector('#renProj').hidden = true; });
  ['#renNome', '#renCli'].forEach(q => s.querySelector(q).addEventListener('keydown', e => { if (e.key === 'Enter') salvaNome(); }));
  s.querySelector('[data-op="dup"]').addEventListener('click', () => {
    const n = JSON.parse(JSON.stringify(p)); n.id = uid(); n.nome = (p.nome || 'Projeto') + ' (cópia)'; n.mod = Date.now();
    n.ambientes.forEach(a => { const old = a.id; a.id = uid(); if (n.ambAtual === old) n.ambAtual = a.id; a.modulos.forEach(m => m.id = uid()); });
    db.projetos.push(n); salvar(); fecharSheet(); renderInicio(); toast('Projeto duplicado');
  });
  s.querySelector('[data-op="del"]').addEventListener('click', () => {
    if (confirmaDel !== id) { confirmaDel = id; menuProjeto(id); return; }
    confirmaDel = null;
    if (db.projetos.length === 1) { const n = novoProjeto('Projeto 1'); db.projetos.push(n); }
    const i = db.projetos.findIndex(x => x.id === id);
    const [rem] = db.projetos.splice(i, 1);
    if (db.atual === id) db.atual = db.projetos[0].id;
    salvar(); fecharSheet(); renderInicio();
    toast(`“${rem.nome}” excluído`, () => { db.projetos.splice(i, 0, rem); salvar(); renderInicio(); });
  });
}

/* ---------- aba Projeto ---------- */
function detalhesMod(m) {
  const k = kindDe(m.tipo);
  if (k === 'avulsa') { const T = TIPOS[m.tipo]; return T.correr ? `${m.qtd || 1} un., ${m.esp} mm, kit de trilhos` : T.estiloFrente && T.estiloFrente !== 'mdf' ? `${m.qtd || 1} un., ${m.esp} mm` : `${m.qtd || 1} un., ${m.esp} mm, fita ${fitaTxt({c:m.fitaC, l:m.fitaL})}`; }
  if (k === 'baseAv') return `${m.qtd || 1} un., réguas de ${m.A} mm, ${m.esp} mm`;
  if (k === 'nichoDec') return `${m.qtd || 1} un., ${m.esp} mm${m.fundo ? ', com fundo' : ', sem fundo'}`;
  if (k === 'tamburato') return `${m.qtd || 1} un., ${m.P} mm de espessura total`;
  if (k === 'armacaoAv') return `${m.qtd || 1} un., réguas ${TIPOS[m.tipo].caixa ? 'em pé' : 'deitadas'}, ${m.esp} mm`;
  if (k === 'tempero') return `${m.qtd || 1} un., ${TIPOS[m.tipo].invisivel ? 'duas bandejas' : 'com frente'}`;
  if (k === 'gaveta') return `${plural(m.qtd || 1, 'gaveta')}, frente de ${m.esp} mm`;
  if (k === 'torre') return TIPOS[m.tipo].geladeira ? `vão livre de ${fmtN(m.L - 2 * m.esp)} mm, nicho de cima de ${m.nichoSup || 400} mm${m.portas ? `, ${plural(m.portas, 'porta')}` : ''}` : `forno ${m.altForno || 600} mm, micro-ondas ${m.altMicro || 450} mm, embaixo ${m.infTipo === 'gav' ? plural(m.gav || 2, 'gaveta') : 'porta'}`;
  if (k === 'painel') { const e = TIPOS[m.tipo].estilo; return e === 'ripaUsinada' ? `ripas de ${m.ripa} mm usinadas, ${m.esp} mm` : e === 'frisosH' ? `${plural(m.nFrisos ?? 2, 'friso')} horizontais, ${m.esp} mm` : e === 'ripaLarga' ? `${plural(Math.max(1, Math.round(m.L / (m.ripaLarga || 200))), 'ripa')}, ${m.esp} mm` : `painel liso de ${m.esp} mm`; }
  const d = [];
  if (m.portas) d.push(plural(m.portas, 'porta'));
  if (m.gav) d.push(plural(m.gav, 'gaveta'));
  const npD = nPratMod(m); if (npD) d.push(plural(npD, 'prateleira'));
  if (!m.portas && !m.gav) d.push('aberto');
  d.push(`${m.esp} mm`);
  return d.join(', ');
}
function renderProjeto() {
  const p = projAtual(), a = ambAtual(), c = calcular();
  const el = $('#tab-projeto');
  el.innerHTML = `
    <div class="fita compacta" role="group" aria-label="Valor da proposta">
      <div><div class="rot">Valor da proposta</div><div class="val">${fmtR(c.orc.total)}</div></div>
      <div class="sub" style="text-align:right">${plural(c.nChapas, 'chapa')} de MDF<br>${plural(c.todos.length, 'módulo')}</div>
    </div>
    <div class="card" style="margin-top:12px">
      <label class="f" style="margin-top:0"><span>Nome do projeto</span><input data-p="nome" value="${esc(p.nome)}" placeholder="Ex.: Apartamento da Maria"></label>
      <div class="g2">
        <label class="f"><span>Cliente</span><input data-p="cliente" value="${esc(p.cliente)}" placeholder="Nome do cliente"></label>
        <label class="f"><span>Telefone</span><input data-p="telefone" value="${esc(p.telefone)}" inputmode="tel" placeholder="(87) 9…"></label>
      </div>
    </div>
    <h2>Ambientes</h2>
    <div class="ambs" role="group" aria-label="Ambientes do projeto">
      ${p.ambientes.map(x => `<button class="amb" data-amb="${x.id}" aria-pressed="${x.id === a.id}">${esc(x.nome)} (${x.modulos.length})</button>`).join('')}
      <button class="amb add" id="addAmb">+ Ambiente</button>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px">
      <button class="btn sec peq" id="renAmb">${IC.lapis} Renomear ${esc(a.nome)}</button>
      ${p.ambientes.length > 1 ? `<button class="btn perigo peq" id="delAmb">${IC.del} Excluir ambiente</button>` : ''}
    </div>
    <h2>Módulos de ${esc(a.nome)}</h2>
    <div class="mods">
      ${a.modulos.length ? a.modulos.map(m => `
        <div class="mod">
          <div class="borda" aria-hidden="true"><i style="background:${CORES[m.cor].hex}"></i><i style="background:${CORES[m.corFrente].hex}"></i></div>
          <button class="corpo" data-edit="${m.id}" aria-label="Editar ${esc(m.nome)}">
            <div class="nome">${esc(m.nome)} <span class="muted small">${['avulsa', 'gaveta', 'baseAv', 'tamburato', 'armacaoAv', 'tempero'].includes(kindDe(m.tipo)) ? 'parte avulsa' : m.pos === 'parede' ? 'na parede' : 'no chão'}</span></div>
            <div class="med">${resumoCampos(m.tipo, m)}</div>
            <div class="det">${detalhesMod(m)}. Caixa ${m.cor}${m.corFrente !== m.cor ? `, frente ${m.corFrente}` : ''}</div>
            <div class="det">${fmtR(c.valorMod[m.id])}</div>
          </button>
          <div class="lado">
            <button data-dup="${m.id}" aria-label="Duplicar">${IC.dup}</button>
            <button data-del="${m.id}" aria-label="Remover">${IC.del}</button>
          </div>
        </div>`).join('') : `<div class="vazio">Nenhum módulo em ${esc(a.nome)}. Adicione o primeiro para gerar 3D, peças e orçamento.</div>`}
    </div>
    ${c.avisos.map(x => `<div class="aviso">${esc(x)}</div>`).join('')}
    <div class="acoes"><button class="btn" id="btnAddMod">${IC.mais} Adicionar módulo</button></div>
    <p class="muted small">Medidas em milímetros: largura × altura × profundidade.</p>
    ${htmlClaudeProjeto(p, a)}`;
  el.querySelectorAll('[data-p]').forEach(i => i.addEventListener('change', () => {
    p[i.dataset.p] = i.value.trim(); p.mod = Date.now(); cache = null; salvar();
    $('#topTitulo').textContent = p.nome || 'Sem nome'; $('#topSub').textContent = p.cliente || 'Sem cliente';
  }));
  el.querySelectorAll('[data-amb]').forEach(b => b.addEventListener('click', () => { p.ambAtual = b.dataset.amb; salvar(); renderProjeto(); }));
  $('#addAmb').addEventListener('click', () => pedirNome('Novo ambiente', `Ambiente ${p.ambientes.length + 1}`, 'Criar ambiente', nome => {
    const n = novoAmbiente(nome); p.ambientes.push(n); p.ambAtual = n.id; mudou();
  }));
  $('#renAmb').addEventListener('click', () => pedirNome('Renomear ambiente', a.nome, 'Salvar nome', nome => { a.nome = nome; mudou(); }));
  $('#delAmb')?.addEventListener('click', () => {
    const i = p.ambientes.indexOf(a);
    p.ambientes.splice(i, 1); p.ambAtual = p.ambientes[0].id; mudou();
    toast(`“${a.nome}” excluído`, () => { p.ambientes.splice(i, 0, a); p.ambAtual = a.id; mudou(); });
  });
  el.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => abrirEditor(b.dataset.edit)));
  el.querySelectorAll('[data-dup]').forEach(b => b.addEventListener('click', () => {
    const i = a.modulos.findIndex(m => m.id === b.dataset.dup);
    a.modulos.splice(i + 1, 0, {...a.modulos[i], id:uid(), nome:a.modulos[i].nome + ' (cópia)'}); mudou(); toast('Módulo duplicado');
  }));
  el.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => {
    const i = a.modulos.findIndex(m => m.id === b.dataset.del);
    const [rem] = a.modulos.splice(i, 1); mudou();
    toast(`“${rem.nome}” removido`, () => { a.modulos.splice(i, 0, rem); mudou(); });
  }));
  $('#btnAddMod').addEventListener('click', () => abrirTipos());
  ligarClaudeProjeto(p, a);
}
function pedirNome(titulo, valor, botao, ok) {
  const s = abrirSheet(`<h2>${esc(titulo)}</h2><label class="f"><span>Nome</span><input class="in" id="inNome" value="${esc(valor)}"></label>
    <div class="acoes"><button class="btn" id="okNome">${esc(botao)}</button><button class="btn sec" id="cancNome">Cancelar</button></div>`);
  const i = $('#inNome'); setTimeout(() => { i.focus(); i.select(); }, 250);
  const fim = () => { const v = i.value.trim(); if (!v) { i.focus(); return; } fecharSheet(); ok(v); };
  $('#okNome').addEventListener('click', fim);
  i.addEventListener('keydown', e => { if (e.key === 'Enter') fim(); });
  $('#cancNome').addEventListener('click', fecharSheet);
}

/* ---------- folha inferior ---------- */
function abrirSheet(html) {
  const s = $('#sheet');
  s.classList.remove('larga', 'lado');
  s.innerHTML = '<div class="alca"></div>' + html;
  s.classList.add('open'); $('#sheetBg').classList.add('open');
  return s;
}
function fecharSheet() { $('#sheet').classList.remove('open'); $('#sheetBg').classList.remove('open'); }
$('#sheetBg').addEventListener('click', fecharSheet);
document.addEventListener('keydown', e => { if (e.key === 'Escape') fecharSheet(); });

function abrirTipos(aoEscolher, grupo) {
  if (!aoEscolher && !abrirTipos.lista) {
    try { abrirCatalogo(grupo === 'avulsas' ? 'avulsas' : ''); return; }
    catch (e) { console.error('Catálogo:', e); fecharCatalogo(); toast('O catálogo não abriu; mostrando a lista simples. (' + (e && e.message || e) + ')'); }
  }
  const extras = db.modelosExtra;
  const s = abrirSheet(`<h2>${aoEscolher ? 'Modelo de partida' : 'Que módulo vai entrar?'}</h2>
    ${!aoEscolher && extras.length ? `<h3>Meus modelos</h3><div class="tipos">${extras.map(x => `<button class="tipo" data-extra="${x.id}">${iconeTipo(x.base)}<div><b>${esc(x.campos.nome || x.nome)}</b><span>${resumoCampos(x.base, x.campos)}</span></div></button>`).join('')}</div>` : ''}
    ${CATS.filter(cat => !grupo || cat.grupo === grupo).map(cat => {
      const tipos = Object.keys(TIPOS).filter(k => TIPOS[k].cat === cat.id);
      return `<h3>${cat.nome}</h3><div class="tipos">${tipos.map(k => { const t = padraoTipo(k); return `<button class="tipo" data-tipo="${k}">${iconeTipo(k)}<div><b>${esc(t.nome)}</b><span>${esc(TIPOS[k].desc)}. ${resumoCampos(k, t)}</span></div></button>`; }).join('')}</div>`;
    }).join('')}`);
  s.querySelectorAll('[data-tipo]').forEach(b => b.addEventListener('click', () => {
    if (aoEscolher) { aoEscolher(b.dataset.tipo); return; }
    const a = ambAtual(), ult = [...a.modulos].reverse().find(x => kindDe(x.tipo) === 'caixa');
    editTmp = mod(b.dataset.tipo, ult ? {cor:ult.cor, corFrente:ult.corFrente} : {}); editId = null; editModo = 'proj'; renderEditor();
  }));
  s.querySelectorAll('[data-extra]').forEach(b => b.addEventListener('click', () => {
    const x = extras.find(e => e.id === b.dataset.extra);
    editTmp = mod(x.base, {...x.campos}); editId = null; editModo = 'proj'; renderEditor();
  }));
}

/* ---------- catálogo de módulos (tela cheia) ---------- */
const CHIPS_CAT = [
  ['giro', 'Armários de Giro', 'roupeiro'], ['aereos', 'Aéreos', 'aereo'], ['balSem', 'Balcões (Sem Rodapé)', 'balcao'], ['balCom', 'Balcões (Com Rodapé)', 'balcaoRod'],
  ['correr', 'Armários de Correr', 'armCorrer'], ['nichos', 'Nichos', 'aereoNicho'], ['torres', 'Torres', 'torre'], ['camas', 'Camas', 'camaCasal'],
  ['paineis', 'Painéis/ Cabeceiras', 'painelRipaLarga'], ['mesas', 'Mesas', 'mesaEscritorio'], ['avulsas', 'Partes Avulsas', 'gaveteiro'],
];
const PV = (n, x) => [n, x || {}];
const SECOES_CAT = [
  {chip:'aereos', t:'Aéreo', tipo:'aereo', p:[PV('Aéreo 1 Vão', {L:400, portas:0, prat:0}), PV('Aéreo 2 Vãos', {L:800, portas:0, prat:0, vaos:2}), PV('Aéreo 3 Vãos', {L:1200, portas:0, prat:0, vaos:3}), PV('Aéreo 4 Vãos', {L:1600, portas:0, prat:0, vaos:4}), PV('Aéreo 1 Porta, 1 Prateleira', {L:400, portas:1, prat:1}), PV('Aéreo 2 Portas, 1 Prateleira', {L:800, portas:2, prat:1}), PV('Aéreo 3 Portas, 2 Prateleiras', {L:1200, portas:3, prat:2}), PV('Aéreo 4 Portas, 2 Prateleiras', {L:1600, portas:4, prat:2, vaos:2})]},
  {chip:'aereos', t:'Aéreo Canto em L', tipo:'aereoCantoL', p:[PV('Aéreo Canto em L 1 Vão', {portas:0, prat:0}), PV('Aéreo Canto em L 2 Portas, 1 Prateleira', {portas:2, prat:1})]},
  {chip:'aereos', t:'Aéreo Canto RETO', tipo:'aereoCantoReto', p:[PV('Aéreo Canto Reto, 1 Vão Pequeno', {L:800, portas:0, prat:0}), PV('Aéreo Canto Reto', {portas:0, prat:1}), PV('Aéreo Canto Reto, 1 Porta, 1 Prateleira', {portas:1, prat:1})]},
  {chip:'balSem', t:'Balcão (SEM Rodapé)', tipo:'balcao', p:[PV('Balcão 1 Vão', {L:400, portas:0, prat:0}), PV('Balcão 2 Vãos', {L:800, portas:0, prat:0, vaos:2}), PV('Balcão 1 Porta, 1 Prateleira', {L:400, portas:1, prat:1}), PV('Balcão 2 Portas, 1 Prateleira', {L:800, portas:2, prat:1}), PV('Balcão 3 Portas, 2 Prateleiras', {L:1200, portas:3, prat:2}), PV('Balcão 4 Portas, 2 Prateleiras', {L:1600, portas:4, prat:2, vaos:2}), PV('Balcão 1 Gaveta, 2 Portas', {L:800, gav:1, portas:2, prat:1}), PV('Balcão Gaveteiro, 3 Gavetas', {L:450, gav:3, portas:0, prat:0})]},
  {chip:'balSem', t:'Balcão Canto RETO (SEM Rodapé)', tipo:'balcaoCantoReto', p:[PV('Balcão Canto Reto, 1 Vão', {portas:0, prat:0}), PV('Balcão Canto Reto, 1 Porta, 1 Prateleira', {portas:1, prat:1})]},
  {chip:'balSem', t:'Balcão Canto em L (SEM Rodapé)', tipo:'balcaoCantoL', p:[PV('Balcão Canto em L 1 Vão', {portas:0, prat:0}), PV('Balcão Canto em L 2 Portas c/ Prateleira', {portas:2, prat:1})]},
  {chip:'balCom', t:'Balcão (COM Rodapé)', tipo:'balcaoRod', p:[PV('Balcão 1 Vão (Com Rodapé)', {L:400, portas:0, prat:0}), PV('Balcão 2 Vãos (Com Rodapé)', {L:800, portas:0, prat:0, vaos:2}), PV('Balcão 1 Porta, 1 Prateleira (Com Rodapé)', {L:400, portas:1, prat:1}), PV('Balcão 2 Portas, 1 Prateleira (Com Rodapé)', {L:800, portas:2, prat:1}), PV('Balcão 3 Portas (Com Rodapé)', {L:1200, portas:3, prat:2}), PV('Balcão 1 Gaveta, 2 Portas (Com Rodapé)', {L:800, gav:1, portas:2, prat:1}), PV('Balcão Gaveteiro, 3 Gavetas (Com Rodapé)', {L:450, gav:3, portas:0, prat:0})]},
  {chip:'balCom', t:'Balcão Canto RETO (COM Rodapé)', tipo:'balcaoCantoRetoRod', p:[PV('Balcão Canto Reto, 1 Vão (Com Rodapé)', {portas:0, prat:0}), PV('Balcão Canto Reto, 1 Porta (Com Rodapé)', {portas:1, prat:1})]},
  {chip:'balCom', t:'Balcão Canto em L (COM Rodapé)', tipo:'balcaoCantoLRod', p:[PV('Balcão Canto em L 1 Vão (Com Rodapé)', {portas:0, prat:0}), PV('Balcão Canto em L 2 Portas, 1 Prateleira (Com Rodapé)', {portas:2, prat:1})]},
  {chip:'giro', t:'Armário de GIRO', tipo:'roupeiro', p:[PV('Armário GIRO 1 Vão, 2 Prateleiras', {L:500, portas:0, gav:0, prat:2}), PV('Armário GIRO 2 Vãos, 4 Prateleiras', {L:1000, portas:0, gav:0, prat:4, vaos:2}), PV('Armário GIRO 3 Vãos, 6 Prateleiras', {L:1500, portas:0, gav:0, prat:6, vaos:3}), PV('Armário GIRO 1 Porta, 2 Prateleiras', {L:500, portas:1, gav:0, prat:2}), PV('Armário GIRO 2 Portas, 2 Prateleiras', {L:1000, portas:2, gav:0, prat:2}), PV('Armário GIRO 2 Portas, 2 Gavetas Internas', {L:1000, portas:2, gav:0, prat:2, gavInt:2}), PV('Armário GIRO 4 Portas, 4 Prateleiras', {L:1800, portas:4, gav:0, prat:4, vaos:2}), PV('Armário GIRO 6 Portas, 6 Prateleiras', {L:2400, portas:6, gav:0, prat:6, vaos:3})]},
  {chip:'giro', t:'Armário de GIRO Canto RETO', tipo:'armGiroCantoReto', p:[PV('Armário GIRO Canto Reto, 1 Vão', {portas:0, prat:0}), PV('Armário GIRO Canto Reto, 3 Prateleiras', {portas:0, prat:3}), PV('Armário GIRO Canto Reto, 1 Porta', {portas:1, prat:3})]},
  {chip:'giro', t:'Armário de GIRO Canto em L', tipo:'armGiroCantoL', p:[PV('Armário GIRO Canto em L, 1 Vão', {portas:0, prat:0}), PV('Armário GIRO Canto em L, 2 Portas, 3 Prateleiras', {portas:2, prat:3})]},
  {chip:'correr', t:'Armário de CORRER', tipo:'armCorrer', p:[PV('Armário Correr 2 Portas, 2 Vãos', {L:1800, portas:2, prat:4, vaos:2}), PV('Armário Correr 3 Portas, 3 Vãos', {L:2400, portas:3, prat:6, vaos:3})]},
  {chip:'correr', t:'Armário de CORRER Canto RETO', tipo:'armCorrerCantoReto', p:[PV('Armário Correr Canto Reto, 2 Portas', {})]},
  {chip:'correr', t:'Armário de CORRER Suspenso Dominus', tipo:'armCorrerDominus', p:[PV('Armário Correr 2 Portas (Suspenso Dominus)', {L:1800, portas:2, vaos:2, prat:4}), PV('Armário Correr 3 Portas (Suspenso Dominus)', {L:2700, portas:3, vaos:3, prat:6})]},
  {chip:'nichos', t:'Nicho Decorativo', tipo:'nichoQuadrado', p:[PV('Nicho Quadrado 30 × 30', {}), PV('Nicho Quadrado 40 × 40 com fundo', {L:400, A:400, fundo:true}), ['Nicho Retangular 60 × 30', {}, 'nichoRet'], ['Nicho Retangular 90 × 30 (prateleira caixa)', {L:900, A:300, P:200}, 'nichoRet'], ['Kit 3 Nichos (50 × 25 + 2 de 20 × 20)', {}, 'nichoKit3'], ['Kit 3 Nichos Quadrados 30/25/20', {}, 'nichoKitQuad'], ['Kit 3 Nichos em Escada', {medTotal:true, L:870, A:660, desloc:270}, 'nichoEscada'], ['Kit 4 Nichos em Escada', {medTotal:true, nEscada:4, L:870, A:880, desloc:270}, 'nichoEscada'], ['Kit 5 Nichos em Escada', {medTotal:true, nEscada:5, L:870, A:1100, desloc:270, elev:900}, 'nichoEscada'], ['Estante de Parede com Nichos 60 × 80 × 22 (preta)', {L:600, A:800, P:220, pos:'parede', elev:1000, fundo:false, cor:'Preto Fosco', portas:0, gav:0, prat:0, vaos:1, div:{o:'h', tp:'fixa', n:[{o:'v', n:[{}, {}], s:[250, null]}, {}, {o:'v', n:[{}, {}], s:[310, null]}]}}, 'nicho'], ['Estante com Nichos Alternados 80 × 120 (de chão)', {L:800, A:1200, P:250, pos:'chao', elev:0, fundo:false, portas:0, gav:0, prat:0, vaos:1, div:{o:'h', tp:'fixa', n:[{o:'v', n:[{}, {}], s:[330, null]}, {}, {o:'v', n:[{}, {}], s:[430, null]}, {}]}}, 'nicho'], ['Nicho Zig 3 vãos 77 × 75 × 15 (preto)', {cor:'Preto Fosco'}, 'nichoZig'], ['Nicho Zig 2 vãos', {vaosZig:2, A:500, L:700}, 'nichoZig'], ['Nicho Zig 4 vãos (estante)', {vaosZig:4, A:1000, L:800, P:250, pos:'chao', elev:0}, 'nichoZig'], ['Nicho com Divisória', {}, 'nichoDivisoria'], ['Nicho Casinha', {}, 'nichoCasinha'], ['Nicho Hexagonal (Colmeia)', {}, 'nichoHex'], ['Nicho Losango (Diamante)', {}, 'nichoLosango'], ['Nicho de Sobrepor 40 × 28 (banheiro)', {}, 'nichoSobrepor']]},
  {chip:'nichos', t:'Nicho', tipo:'aereoNicho', p:[PV('Nicho Simples', {}), PV('Nicho com Prateleira', {A:600, prat:1}), PV('Nicho 2 Vãos', {L:1000, vaos:2})]},
  {chip:'nichos', t:'Nicho de 3 Lados', tipo:'nicho3', p:[PV('Nicho de 3 Lados', {}), PV('Nicho de 3 Lados, 1 Prateleira', {A:600, prat:1}), PV('Nicho de 3 Lados, 3 Prateleiras', {A:1200, prat:3})]},
  {chip:'nichos', t:'Nicho para Micro-ondas', tipo:'microondas', p:[PV('Nicho Micro-ondas', {}), PV('Nicho Micro-ondas (com Fundo)', {fundo:true})]},
  {chip:'nichos', t:'Estante', tipo:'nicho', p:[PV('Estante 4 Prateleiras', {}), PV('Estante de Parede com Nichos 60 × 80 × 22', {L:600, A:800, P:220, pos:'parede', elev:1000, fundo:false, cor:'Preto Fosco', portas:0, gav:0, prat:0, vaos:1, div:{o:'h', tp:'fixa', n:[{o:'v', n:[{}, {}], s:[250, null]}, {}, {o:'v', n:[{}, {}], s:[310, null]}]}}), PV('Estante 2 Vãos, 8 Prateleiras', {L:1600, vaos:2, prat:8})]},
  {chip:'torres', t:'Torre', tipo:'torre', p:[PV('Torre Quente Forno e Micro-ondas, 2 Portas', {}), PV('Torre Quente Forno e Micro-ondas, 3 Gavetas', {infTipo:'gav'})]},
  {chip:'torres', t:'Torre para Geladeira', tipo:'torreGeladeira', p:[PV('Torre Geladeira 1 Vão', {portas:0}), PV('Torre Geladeira 2 Portas', {portas:2}), PV('Torre Geladeira 1 Porta', {portas:1})]},
  {chip:'paineis', t:'Painel/ Cabeceira Lisa', tipo:'painel', p:[PV('Painel Lisa (na parede)', {}), ['Cabeceira Lisa (no chão)', {}, 'cabLisa']]},
  {chip:'paineis', t:'Painel/ Cabeceira de Ripa Usinada', tipo:'painelRipaUsinada', p:[PV('Painel de Ripa Usinada (na parede)', {}), ['Cabeceira de Ripa Usinada (no chão)', {}, 'cabRipaUsinada']]},
  {chip:'paineis', t:'Painel/ Cabeceira c/ Frisos Horizontais', tipo:'painelFrisosH', p:[PV('Painel c/ Frisos Horizontais (na parede)', {}), ['Cabeceira c/ Frisos Horizontais (no chão)', {}, 'cabFrisosH']]},
  {chip:'paineis', t:'Painel/ Cabeceira de Ripa Larga', tipo:'painelRipaLarga', p:[PV('Painel de Ripa Larga (na parede)', {}), ['Cabeceira de Ripa Larga (no chão)', {}, 'cabRipaLarga']]},
  {chip:'mesas', t:'Mesa de Escritório', tipo:'mesaEscritorio', p:[PV('Mesa de Escritório', {})]},
  {chip:'mesas', t:'Mesa em L', tipo:'mesaL', p:[PV('Mesa em L', {})]},
  {chip:'camas', t:'Cama de Solteiro', tipo:'camaSolteiro', p:[PV('Cama de Solteiro', {}), PV('Cama de Solteirão', {L:1000, P:2070})]},
  {chip:'camas', t:'Cama de Casal', tipo:'camaCasal', p:[PV('Cama de Casal', {}), PV('Cama Queen', {L:1620, P:2020}), PV('Cama Viúva', {L:1320})]},
  {chip:'avulsas', t:'Estrutura', cat:'estrutura'},
  {chip:'avulsas', t:'Gaveteiro/ Gavetas', cat:'gavetas'},
  {chip:'avulsas', t:'Portas', cat:'portas'},
];
const CAT = {chip:'', busca:'', carac:'', salvos:false, abertas:new Set(), cards:[]};
const CARAC = [['', 'Característica'], ['portas', 'Com portas'], ['vaos', 'Vãos abertos'], ['gavetas', 'Com gavetas'], ['canto', 'Cantos'], ['rodape', 'Com rodapé'], ['parede', 'Na parede'], ['chao', 'No chão']];
const semAc = x => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function cardsDaSecao(sec) {
  if (sec.cat) return Object.keys(TIPOS).filter(k => TIPOS[k].cat === sec.cat).map(k => ({tipo:k, extra:{}, nome:padraoTipo(k).nome}));
  return [{tipo:sec.tipo, extra:{}, nome:padraoTipo(sec.tipo).nome, base:true}, ...sec.p.map(([n, x, tp]) => ({tipo:tp || sec.tipo, extra:x, nome:n}))];
}
function caracOk(c) {
  if (!CAT.carac) return true;
  const T = TIPOS[c.tipo], m = {...padraoTipo(c.tipo), ...c.extra};
  return ({portas:m.portas > 0, vaos:!m.portas && !m.gav && ['caixa', 'cantoL'].includes(kindDe(c.tipo)), gavetas:m.gav > 0 || m.gavInt > 0 || kindDe(c.tipo) === 'gaveta' || m.infTipo === 'gav',
    canto:!!(T.canto || T.kind === 'cantoL'), rodape:!!T.rodape, parede:m.pos === 'parede', chao:m.pos !== 'parede' && !['avulsa', 'gaveta', 'baseAv', 'tamburato', 'armacaoAv', 'tempero'].includes(kindDe(c.tipo))})[CAT.carac];
}
function abrirCatalogo(chip) {
  CAT.chip = chip || ''; CAT.busca = ''; CAT.carac = ''; CAT.salvos = false; CAT.abertas = new Set();
  let el = $('#catt');
  if (!el) {
    el = document.createElement('div'); el.id = 'catt'; el.className = 'catt'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Escolher módulo');
    el.innerHTML = `<header class="catt-bar"><button id="cattX" aria-label="Voltar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M15 18l-6-6 6-6"/></svg></button><h1>Móvel</h1><span></span></header>
      <div class="catt-corpo" id="cattCorpo"></div>
      <footer class="catt-pe"><button class="btn sec" id="cattVoltar">Voltar</button><button class="btn" id="cattIr">Ir para o ambiente →</button></footer>`;
    document.body.appendChild(el);
    ['#cattX', '#cattVoltar', '#cattIr'].forEach(id => el.querySelector(id).addEventListener('click', fecharCatalogo));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#catt').hidden && !$('#sheet').classList.contains('open')) fecharCatalogo(); });
  }
  el.hidden = false; document.body.style.overflow = 'hidden';
  try { renderCatalogo(true); } catch (e) { el.hidden = true; document.body.style.overflow = ''; throw e; }
}
function fecharCatalogo() { const el = $('#catt'); if (el) el.hidden = true; document.body.style.overflow = ''; }
function renderCatalogo(tudo) {
  const corpo = $('#cattCorpo'), p = projAtual(), a = ambAtual();
  if (tudo) {
    corpo.innerHTML = `<div class="catt-amb"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>Ambiente:
        ${p.ambientes.length > 1 ? `<select id="cattAmb" aria-label="Ambiente">${p.ambientes.map(x => `<option value="${x.id}" ${x.id === a.id ? 'selected' : ''}>${esc(x.nome)}</option>`).join('')}</select>` : `<b style="color:var(--ink)">${esc(a.nome)}</b>`}</div>
      <div class="catt-tit"><h2>Selecione para Personalizar</h2></div>
      <div class="catt-filtros">
        <label class="catt-busca"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input class="in" id="cattBusca" type="search" placeholder="Buscar Modelo, Categoria, Item…" aria-label="Buscar"></label>
        <select id="cattCatSel" aria-label="Categoria"><option value="">Categoria</option>${CHIPS_CAT.map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select>
        <select id="cattCarac" aria-label="Característica">${CARAC.map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select>
        <button class="catt-salvos" id="cattSalvos" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>Salvos</button>
      </div>
      <div class="catt-chips" id="cattChips"></div>
      <div id="cattLista"></div>`;
    $('#cattAmb')?.addEventListener('change', e => { p.ambAtual = e.target.value; salvar(); });
    $('#cattBusca').addEventListener('input', e => { CAT.busca = e.target.value; renderCatalogo(); });
    $('#cattCatSel').addEventListener('change', e => { CAT.chip = e.target.value; renderCatalogo(); });
    $('#cattCarac').addEventListener('change', e => { CAT.carac = e.target.value; renderCatalogo(); });
    $('#cattSalvos').addEventListener('click', () => { CAT.salvos = !CAT.salvos; renderCatalogo(); });
    corpo.scrollTop = 0;
  }
  $('#cattCatSel').value = CAT.chip; $('#cattSalvos').setAttribute('aria-pressed', CAT.salvos);
  CAT.cards = [];
  const reg = c => { CAT.cards.push(c); return CAT.cards.length - 1; };
  const contagem = Object.fromEntries(CHIPS_CAT.map(([k]) => [k, SECOES_CAT.filter(s => s.chip === k).reduce((n, s) => n + cardsDaSecao(s).length, 0)]));
  $('#cattChips').innerHTML = CHIPS_CAT.map(([k, n, tp]) => `<button class="catt-chip" data-chip="${k}" aria-pressed="${CAT.chip === k}"><span class="bol">${imgCard(reg({tipo:tp, extra:{}, chip:true}))}<span class="n">${contagem[k]}</span></span>${n}</button>`).join('');
  const q = semAc(CAT.busca).trim();
  let html = '';
  if (CAT.salvos) {
    const ex = db.modelosExtra.filter(x => !q || semAc(x.campos.nome || x.nome).includes(q));
    html = ex.length ? secaoHtml('Meus modelos salvos', ex.map(x => ({tipo:x.base, extra:{...x.campos}, nome:x.campos.nome || x.nome, extraId:x.id})), 'salvos', reg)
      : '<p class="catt-vazio">Nenhum modelo salvo ainda. Crie modelos adicionais em Preferências de construção.</p>';
  } else {
    SECOES_CAT.forEach((sec, i) => {
      if (CAT.chip && sec.chip !== CAT.chip) return;
      const chipN = (CHIPS_CAT.find(c => c[0] === sec.chip) || [])[1];
      let cards = cardsDaSecao(sec).filter(caracOk);
      if (q) cards = cards.filter(c => semAc(`${c.nome} ${sec.t} ${chipN} ${TIPOS[c.tipo].desc}`).includes(q));
      if (cards.length) html += secaoHtml(sec.t, cards, 's' + i, reg);
    });
    if (!html) html = '<p class="catt-vazio">Nada encontrado. Tente outra palavra ou limpe os filtros.</p>';
  }
  $('#cattLista').innerHTML = html;
  const corpo2 = $('#cattCorpo');
  corpo2.querySelectorAll('[data-chip]').forEach(b => b.addEventListener('click', () => { CAT.chip = CAT.chip === b.dataset.chip ? '' : b.dataset.chip; renderCatalogo(); }));
  corpo2.querySelectorAll('[data-ver]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.ver; CAT.abertas.has(k) ? CAT.abertas.delete(k) : CAT.abertas.add(k); renderCatalogo(); }));
  corpo2.querySelectorAll('[data-seta]').forEach(b => b.addEventListener('click', () => { const r = b.previousElementSibling; r.scrollBy({left:r.clientWidth * 0.8}); }));
  corpo2.querySelectorAll('[data-card]').forEach(b => b.addEventListener('click', () => escolherCard(CAT.cards[+b.dataset.card])));
  ligarThumbs(corpo2);
}
function secaoHtml(titulo, cards, chave, reg) {
  const toda = CAT.abertas.has(chave), muitos = cards.length > 4;
  return `<section class="catt-sec"><div class="catt-sec-h"><h3>${esc(titulo)}<small>${cards.length}</small></h3>${muitos ? `<button class="catt-ver" data-ver="${chave}">${toda ? 'Ver menos' : 'Ver Tudo ›'}</button>` : ''}</div>
    <div class="catt-row ${toda ? 'toda' : ''}"><div class="catt-cards">${cards.map(c => { const i = reg(c), m = {...padraoTipo(c.tipo), ...c.extra};
      return `<button class="cc" data-card="${i}"><span class="cc-img">${imgCard(i)}</span>${c.base ? '<span class="cc-pers">Personalizar Modelo</span>' : ''}<span class="cc-nome">${esc(c.nome)}</span><span class="cc-med">${resumoCampos(c.tipo, m)} mm</span></button>`; }).join('')}</div>
    ${muitos ? `<button class="catt-seta" data-seta aria-label="Mais modelos"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg></button>` : ''}</div></section>`;
}
function modCard(c) { return mod(c.tipo, {...JSON.parse(JSON.stringify(c.extra)), ...(c.base || c.chip ? {} : {nome:c.nome})}); }
const SEM_3D = ['avulsa', 'gaveta', 'baseAv', 'tamburato', 'armacaoAv', 'tempero'];
function imgCard(i) {
  const c = CAT.cards[i];
  if (SEM_3D.includes(kindDe(c.tipo)) || typeof THREE === 'undefined') return iconeTipo(c.tipo);
  const k = chaveThumb(c), u = THUMBS_CAT.get(k);
  return u ? `<img src="${u}" alt="">` : `<img alt="" data-th="${i}">`;
}
const THUMBS_CAT = new Map();
let RTC_LINHA = null, RTC = null, filaTh = [], obsTh = null, rodandoTh = false;
function chaveThumb(c) { return c.tipo + '|' + JSON.stringify(c.extra) + '|' + db.cfg.corPadrao + db.cfg.corFrentePadrao; }
function ligarThumbs(raiz) {
  if (obsTh) obsTh.disconnect();
  filaTh = [];
  obsTh = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { obsTh.unobserve(e.target); filaTh.push(e.target); rodarFilaTh(); } }), {root:raiz, rootMargin:'200px'});
  raiz.querySelectorAll('img[data-th]').forEach(im => obsTh.observe(im));
}
function rodarFilaTh() {
  if (rodandoTh) return; rodandoTh = true;
  const passo = () => {
    const im = filaTh.shift();
    if (!im) { rodandoTh = false; return; }
    if (im.isConnected && !im.src) { const c = CAT.cards[+im.dataset.th]; if (c) { try { const u = thumbModulo(c); if (u) im.src = u; } catch (e) { console.error('miniatura', e); } } }
    setTimeout(passo, 0);
  };
  passo();
}
function thumbModulo(c) {
  const k = chaveThumb(c);
  if (THUMBS_CAT.has(k)) return THUMBS_CAT.get(k);
  if (RTC === false) return null;
  if (!RTC) {
    try {
      const r = new THREE.WebGLRenderer({antialias:true, preserveDrawingBuffer:true});
      r.setPixelRatio(1); r.setSize(352, 240, false); r.outputEncoding = THREE.sRGBEncoding;
      const sc = new THREE.Scene(); sc.background = new THREE.Color('#ffffff');
      sc.add(new THREE.HemisphereLight(0xffffff, 0x6f6a62, 0.55));
      const d1 = new THREE.DirectionalLight(0xffffff, 0.75); d1.position.set(-3, 4, 4); sc.add(d1);
      const d2 = new THREE.DirectionalLight(0xffffff, 0.2); d2.position.set(4, 1, 2); sc.add(d2);
      RTC_LINHA = new THREE.LineBasicMaterial({color:0x4a5258});
      RTC = {r, sc, cam:new THREE.PerspectiveCamera(28, 352 / 240, 0.01, 100)};
    } catch (e) { RTC = false; return null; }
  }
  const mp = mostrarPortas; mostrarPortas = true;
  let g = null;
  try { g = moduloMesh(modCard(c), db.cfg); } catch (e) { g = null; }
  mostrarPortas = mp;
  if (!g) { THUMBS_CAT.set(k, null); return null; }
  g.traverse(n => { if (n.isLineSegments) { if (n.material && n.material !== RTC_LINHA) n.material.dispose(); n.material = RTC_LINHA; } });
  g.scale.setScalar(0.001); RTC.sc.add(g); g.updateMatrixWorld(true);
  const bx = new THREE.Box3().setFromObject(g), ctr = bx.getCenter(new THREE.Vector3()), sz = bx.getSize(new THREE.Vector3());
  const raio = sz.length() / 2, cam = RTC.cam, dir = new THREE.Vector3(-0.62, 0.42, 1).normalize();
  const dist = raio / Math.sin(cam.fov * Math.PI / 360) * 0.92;
  cam.position.copy(ctr).addScaledVector(dir, dist); cam.lookAt(ctr); cam.near = dist / 50; cam.far = dist * 4; cam.updateProjectionMatrix();
  RTC.r.render(RTC.sc, cam);
  const u = RTC.r.domElement.toDataURL('image/jpeg', 0.86);
  RTC.sc.remove(g); g.traverse(n => { if (n.isLineSegments) n.material = null; }); limparGrupo(g);
  THUMBS_CAT.set(k, u);
  return u;
}
function escolherCard(c) {
  fecharCatalogo();
  const a = ambAtual(), ult = [...a.modulos].reverse().find(x => kindDe(x.tipo) === 'caixa');
  const cores = c.extraId ? {} : (ult ? {cor:ult.cor, corFrente:ult.corFrente} : {});
  editTmp = mod(c.tipo, {...cores, ...JSON.parse(JSON.stringify(c.extra)), ...(c.base ? {} : {nome:c.nome})}); editId = null; editModo = 'proj'; renderEditor();
}
function resumoCampos(tipo, t) {
  const k = kindDe(tipo);
  if (k === 'cantoL') return `${t.L} × ${t.L2} × ${t.A}`;
  if (['avulsa', 'armacaoAv'].includes(k)) return `${t.L} × ${t.A}`;
  if (k === 'painel') return `${t.L} × ${t.A}`;
  return `${t.L} × ${t.A} × ${t.P}`;
}

/* ---------- editor de módulo ---------- */
let editTmp = null, editId = null, editModo = 'proj';
function abrirEditor(id) {
  const m = ambAtual().modulos.find(x => x.id === id);
  editTmp = JSON.parse(JSON.stringify(m)); editId = id; editModo = 'proj'; renderEditor();
}
const LIM_ST = {nEscada:[2, 8], vaosZig:[2, 6], vaos:[1, 6], gavInt:[0, 6], prat:[0, 18], portas:[0, 8], gav:[0, 6], qtd:[1, 50], fitaC:[0, 2], fitaL:[0, 2], nFrisos:[1, 12]};
function stepper(k) {
  return `<div class="step"><button data-st="${k}" data-d="-1" aria-label="Menos">−</button><b>${editTmp[k]}</b><button data-st="${k}" data-d="1" aria-label="Mais">+</button></div>`;
}
function seg(k, ops, obj = editTmp, attr = 'data-seg') {
  return `<div class="seg" role="group">${ops.map(([v, r]) => `<button ${attr}="${k}" data-v="${v}" aria-pressed="${String(obj[k]) === String(v)}">${r}</button>`).join('')}</div>`;
}
function swatches(k, obj = editTmp, attr = 'data-cor') {
  return `<div class="cores">${Object.entries(CORES).map(([n, c]) => `<button class="cor" ${attr}="${k}" data-v="${esc(n)}" aria-pressed="${obj[k] === n}" aria-label="${esc(n)}" title="${esc(n)}" style="background:${c.hex}"></button>`).join('')}</div><div class="cor-nome">${esc(obj[k])}</div>`;
}
/* ---------- editor de módulo em tela cheia (estilo Estrutura) ---------- */
const lerPrefEd = k => { try { return localStorage.getItem('cep_ed_' + k); } catch (e) { return null; } };
const salvarPrefEd = (k, v) => { try { localStorage.setItem('cep_ed_' + k, v); } catch (e) {} };
const edUI = {alvo:null, passo:'estrutura', aba:'div', zoom:1, esp:false, frentes:true, tamp:false, doCatalogo:false, vista:lerPrefEd('vista') === '3d' ? '3d' : '2d', cotas3d:lerPrefEd('cotas') !== '0'};
const COR_DIM = {L:'#7B3FE4', A:'#2E8B3E', P:'#A0791E', L2:'#2F6FD0'};
function edPartes(m) {
  const kind = kindDe(m.tipo), T = TIPOS[m.tipo] || {};
  const st = (k, r) => `<div class="linha"><span>${r}</span>${stepper(k)}</div>`;
  const sg = (k, r, ops) => `<div class="linha"><span>${r}</span>${seg(k, ops)}</div>`;
  const nt = x => `<p class="muted small">${x}</p>`;
  const esp3 = sg('esp', 'Espessura da chapa', [[15, '15 mm'], [18, '18 mm'], [25, '25 mm']]);
  const posE = [sg('pos', 'Fixação', [['chao', 'Chão'], ['parede', 'Parede']]), ...(m.pos === 'parede' ? [edMm('elev', 'Altura do chão até a base')] : [])];
  const P = {dims:[['L', 'Largura'], ['A', 'Altura'], ['P', 'Profundidade']], div:[], int:[], por:[], cores:[['cor', 'Cor da caixa']], tamp:false, abas:false};
  if (kind === 'caixa') {
    Object.assign(P, {abas:true, tamp:true, cores:[['cor', 'Cor da caixa'], ['corFrente', 'Cor das portas e frentes']]});
    P.div = [cartoesJunta(m), ...(m.div ? [`<div class="edt-dica"><b>Divisões desenhadas</b><span>${(() => { const L0 = layoutDiv(m.div, 0, 0, 1000, 1000, 15, 'r'); return `${plural(L0.vaos.length, 'vão', 'vãos')}, ${plural(L0.vert.length, 'divisória em pé', 'divisórias em pé')}, ${plural(L0.horiz.length, 'deitada', 'deitadas')}`; })()}. Clique num vão do desenho para dividir, ajustar ou remover.</span><button class="btn sec" id="edLimparDiv">Limpar divisões</button></div>`]
      : [st('vaos', 'Vãos (divisórias em pé)'), st('prat', 'Prateleiras (no total)'), '<p class="edt-dica-s">Ou clique dentro do módulo no desenho para dividir cada vão do seu jeito.</p>']),
      ...(T.canto ? [edMm('portaCanto', 'Largura da porta (o resto fica cego)'), sg('ladoCanto', 'Lado cego do canto', [['esq', 'Esquerdo'], ['dir', 'Direito']]), sg('tapaVista', 'Tapa-vista de 70 mm', [[true, 'Com'], [false, 'Sem']])] : []),
      ...(T.aberto ? [sg('aberto', 'Lado aberto', [['topo', 'Sem topo'], ['base', 'Sem base'], ['nenhum', 'Fechado']])] : []),
      sg('topo', 'Topo', [['inteiro', 'Inteiro'], ['travessas', 'Travessas'], ['reguaEmPe', 'Régua em pé']]), sg('fundo', 'Fundo', [[true, 'Com'], [false, 'Sem']]), esp3, ...posE];
    P.int = ['<p class="edt-dica-s">Clique num vão do desenho para colocar gaveteiro, forno, micro-ondas, cabideiro, sapateira ou porta-temperos.</p>', st('gav', 'Gavetas (frentes) no módulo todo'), ...(m.portas > 0 ? [st('gavInt', 'Gavetas internas (atrás das portas)')] : [nt('Gavetas internas aparecem quando o módulo tem portas.')])];
    P.por = [`<p class="edt-dica-s">Clique num vão do desenho para colocar porta só nele (giro, báscula ou correr, em MDF, alumínio, provençal, ripado…).${portasVaos(m) ? ` <b>${plural(portasVaos(m), 'vão com porta', 'vãos com porta')}.</b>` : ''}</p>`, st('portas', T.correr ? 'Portas de correr no módulo todo' : 'Portas no módulo todo'), ...(T.correr ? [] : [sg('frente', 'Portas e frentes', [['sobreposta', 'Sobrepostas'], ['embutida', 'Embutidas']])]), sg('espFrente', 'Espessura das portas e frentes', [[15, '15 mm'], [18, '18 mm']])];
  } else if (kind === 'cantoL') {
    Object.assign(P, {abas:true, dims:[['L', 'Lado A (na parede)'], ['L2', 'Lado B (saindo)'], ['A', 'Altura'], ['P', 'Profundidade']], cores:[['cor', 'Cor da caixa'], ['corFrente', 'Cor das portas']]});
    P.div = [st('prat', 'Prateleiras'), sg('fundo', 'Fundo', [[true, 'Com'], [false, 'Sem']]), sg('esp', 'Espessura da chapa', [[15, '15 mm'], [18, '18 mm']]), ...posE];
    P.int = [nt('O canto em L não leva gavetas internas.')];
    P.por = [nt(m.portas ? 'Duas portas articuladas no canto (dobradiça de canto). Para tirar as portas, use o modelo “1 Vão”.' : 'Sem portas.')];
  } else if (kind === 'torre') {
    Object.assign(P, {abas:true, cores:[['cor', 'Cor da caixa'], ['corFrente', 'Cor das portas e frentes']]});
    P.div = T.geladeira ? [cartoesJunta(m), edMm('nichoSup', 'Altura do nicho de cima'), esp3, nt(`Vão livre para a geladeira: ${fmtN(m.L - 2 * m.esp)} × ${fmtN(m.A - (m.nichoSup || 400) - m.esp)} mm.`)]
      : [cartoesJunta(m), edMm('altInf', 'Parte de baixo'), edMm('altForno', 'Nicho do forno'), edMm('altMicro', 'Nicho do micro-ondas'), esp3, nt(`Porta de cima: ${fmtN(m.A - (m.altInf ?? 800) - (m.altForno || 600) - (m.altMicro || 450))} mm.`)];
    P.int = T.geladeira ? [nt('A torre de geladeira não leva gavetas.')] : [sg('infTipo', 'Parte de baixo', [['porta', 'Porta'], ['gav', 'Gavetas']]), ...(m.infTipo === 'gav' ? [st('gav', 'Gavetas')] : [])];
    P.por = T.geladeira ? [st('portas', 'Portas do nicho de cima')] : [nt('Porta embaixo (ou gavetas) e porta em cima, nos tamanhos da aba Divisões.')];
  } else if (kind === 'mesa') { Object.assign(P, {dims:T.emL ? [['L', 'Lado A'], ['L2', 'Lado B'], ['P', 'Profundidade'], ['A', 'Altura']] : [['L', 'Largura'], ['P', 'Profundidade'], ['A', 'Altura']], cores:[['cor', 'Cor da mesa']]}); P.div = [nt('Estrutura, régua traseira e fixação vêm do modelo de construção.')]; }
  else if (kind === 'cama') { Object.assign(P, {dims:[['L', 'Largura'], ['P', 'Comprimento'], ['A', 'Altura']], cores:[['cor', 'Cor da cama']]}); P.div = [esp3, sg('estrado', 'Estrado', [[true, 'Com'], [false, 'Sem']])]; }
  else if (kind === 'painel') {
    Object.assign(P, {dims:[['L', 'Largura'], ['A', 'Altura']], cores:[['corFrente', 'Cor do painel']]});
    P.div = [...(T.estilo === 'ripaUsinada' ? [edMm('ripa', 'Largura de cada ripa')] : []), ...(T.estilo === 'frisosH' ? [st('nFrisos', 'Quantidade de frisos')] : []),
      ...(T.estilo === 'ripaLarga' ? [edMm('ripaLarga', 'Largura aproximada de cada ripa'), nt((() => { const r = geoPainel(m, db.cfg).ripas; return `Saem ${r.length} ripas de ${fmtN(r[0] ? r[0].w : 0, 1)} mm, com friso de 4 mm entre elas.`; })())] : []),
      sg('esp', ['ripaUsinada', 'ripaLarga'].includes(T.estilo) ? 'Espessura das ripas' : 'Espessura do painel', [[6, '6 mm'], [15, '15 mm'], [18, '18 mm'], [25, '25 mm']]), ...posE,
      nt('Armação, veio, divisão e extremidades vêm do modelo de construção.')];
  }
  else if (kind === 'baseAv') { Object.assign(P, {dims:[['L', 'Comprimento'], ['P', 'Profundidade'], ['A', 'Altura']], cores:[['cor', 'Cor']]}); P.div = [esp3, st('qtd', 'Quantidade')]; }
  else if (kind === 'nichoDec') {
    const est = T.estilo;
    if (est === 'escada') { if (m.nEscada == null) m.nEscada = 3; if (m.desloc == null) m.desloc = Math.round(m.L * 0.45); if (/^Kit \d+ Nichos em Escada/.test(m.nome)) m.nome = m.nome.replace(/\d+/, m.nEscada); }
    if (est === 'zig') { if (m.vaosZig == null) m.vaosZig = T.vaosZig || 3; if (m.desloc == null) m.desloc = Math.round(m.L * 0.25); }
    const totE = est === 'escada' && m.medTotal === true;
    Object.assign(P, {dims:totE ? [['L', 'Largura total'], ['A', 'Altura total'], ['P', 'Profundidade']] : est === 'hex' ? [['L', 'Largura (ponta a ponta)'], ['P', 'Profundidade']] : est === 'kit3' ? [['L', 'Largura do grande'], ['A', 'Altura do grande'], ['L2', 'Lado dos quadrados'], ['P', 'Profundidade']] : est === 'kitQuad' ? [['A', 'Lado do maior'], ['P', 'Profundidade']] : est === 'escada' ? [['L', 'Largura de cada'], ['A', 'Altura de cada'], ['P', 'Profundidade']] : [['L', 'Largura'], ['A', 'Altura'], ['P', 'Profundidade']], cores:[['cor', 'Cor do nicho']]});
    const fE = est === 'escada' ? nichoFormas(m) : null;
    P.div = [...(['ret', 'kit3', 'kitQuad', 'escada', 'div'].includes(est) ? [cartoesJunta(m)] : []), esp3, ...(['casa', 'hex', 'los'].includes(est) ? [] : [sg('prefuro', 'Prefuração dos parafusos na CNC', [[true, 'Com'], [false, 'Sem']])]), ...(est === 'escada' ? [sg('medTotal', 'As medidas são', [[false, 'De cada nicho'], [true, 'Do conjunto (total)']]), st('nEscada', 'Quantidade de nichos (retângulos)'), edMm('desloc', 'Quanto os nichos se desencontram'), nt(`<b>Cada nicho: ${fmtN(fE[0].w)} × ${fmtN(fE[0].h)} × ${fmtN(m.P)} mm.</b> Conjunto: ${fmtN(Math.round(nichoBBox(m).w))} × ${fmtN(Math.round(nichoBBox(m).h))} mm.`)] : []), ...(est === 'zig' ? [st('vaosZig', 'Vãos (níveis)'), edMm('desloc', 'Quanto cada prateleira sobra para o lado')] : [sg('fundo', 'Fundo', [[false, 'Sem fundo'], [true, 'Com fundo (HDF 6 mm)']])]), st('qtd', 'Quantidade'), ...posE,
      nt(({kitQuad:'Os outros dois quadrados ficam com 5/6 e 2/3 do maior.', casa:'O telhado é a 45°; a parte reta das laterais é a altura menos metade da largura.', hex:'A altura sai sozinha (seis lados iguais).', los:'Largura e altura são as diagonais do losango.', escada:'Os nichos têm a mesma medida e ficam desencontrados, um para cada lado.', zig:'As prateleiras se alternam: uma encosta à esquerda, a seguinte à direita. Cada vão tem duas divisórias.'})[est] || 'Caixa aberta: tampo e base inteiros, laterais entre eles.')];
  }
  else if (kind === 'tamburato') { Object.assign(P, {dims:[['L', 'Comprimento'], ['A', 'Largura'], ['P', 'Espessura total']], cores:[['cor', 'Cor']]}); P.div = [sg('esp', 'Chapa do quadro interno', [[15, '15 mm'], [18, '18 mm']]), st('qtd', 'Quantidade'), nt('As duas capas saem em MDF 6 mm.')]; }
  else if (kind === 'armacaoAv') { Object.assign(P, {dims:[['L', 'Largura'], ['A', 'Altura']], cores:[['cor', 'Cor']]}); P.div = [esp3, st('qtd', 'Quantidade'), nt('As réguas têm a largura padrão das réguas.')]; }
  else if (kind === 'tempero') { Object.assign(P, {cores:T.invisivel ? [['cor', 'Cor da estrutura']] : [['cor', 'Cor da estrutura'], ['corFrente', 'Cor da frente']]}); P.div = [sg('esp', 'Espessura da chapa', [[15, '15 mm'], [18, '18 mm']]), st('qtd', 'Quantidade')]; }
  else if (kind === 'avulsa' && (T.estiloFrente || T.correr)) { Object.assign(P, {dims:[['L', 'Altura da porta'], ['A', 'Largura da porta']], cores:[['corFrente', 'Cor']]}); P.div = [esp3, st('qtd', 'Quantidade'), nt(T.correr ? 'Conta um kit de trilhos para cada par de portas.' : T.bascula ? 'Abre para cima; as dobradiças são contadas pela largura.' : 'As dobradiças são contadas pela altura.')]; }
  else if (kind === 'avulsa') { Object.assign(P, {dims:[['L', 'Comprimento'], ['A', 'Largura']], cores:[[T.frente ? 'corFrente' : 'cor', 'Cor']]}); P.div = [sg('esp', 'Espessura da chapa', [[15, '15 mm'], [18, '18 mm']]), st('qtd', 'Quantidade'), st('fitaC', 'Lados do comprimento com fita'), st('fitaL', 'Lados da largura com fita'), sg('engrossada', 'Engrossada (duas chapas)', [[false, 'Não'], [true, 'Sim']])]; }
  else { Object.assign(P, {dims:[['L', T.semFrente ? 'Larg. do vão' : 'Larg. frente'], ['A', T.semFrente ? 'Alt. da caixa' : 'Alt. frente'], ['P', 'Profundidade']], cores:[['corFrente', 'Cor da frente']]}); P.div = [sg('esp', T.semFrente ? 'Espessura da chapa' : 'Espessura da frente', [[15, '15 mm'], [18, '18 mm']]), st('qtd', 'Quantidade')]; }
  return P;
}
function ilusJunta(qual, dentro) {
  // caixa em perspectiva (frente aberta) com a peça escolhida em âmbar e a lupa mostrando a junta
  const AM = '#FFD36B', AMs = '#B7791F', F = '#3d454a', B = '#FFFFFF', IN = '#EDEFED', LA = '#E3E6E3';
  const x0 = 112, x1 = 170, yT = 28, yB = 108, t = 6, dx = 18, dy = -11;
  const P = pts => pts.map(p => p.join(',')).join(' ');
  const pol = (pts, fill, st = F, w = 1) => `<polygon points="${P(pts)}" fill="${fill}" stroke="${st}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const ehBase = qual === 'base';
  const bDentro = ehBase ? dentro : false, tDentro = ehBase ? false : dentro;   // a outra peça fica no jeito “por fora”
  const latY0 = ehBase ? (bDentro ? yB : yB - t) : yB - t, latY1 = ehBase ? yT + t : (tDentro ? yT : yT + t);
  let g = '';
  // fundo e paredes internas
  g += pol([[x0 + t, yT + t], [x0 + t + dx, yT + t + dy], [x1 - t + dx, yT + t + dy], [x1 - t + dx, yB - t + dy], [x0 + t + dx, yB - t + dy], [x0 + t, yB - t]], IN, '#b8bdb9', .6);
  g += pol([[x0 + t + dx, yT + t + dy], [x1 - t + dx, yT + t + dy], [x1 - t + dx, yB - t + dy], [x0 + t + dx, yB - t + dy]], '#F6F7F6', '#b8bdb9', .6);
  // lateral direita (face externa) e topo externo
  g += pol([[x1, yT], [x1 + dx, yT + dy], [x1 + dx, yB + dy], [x1, yB]], LA);
  const topoAm = !ehBase, topoInteiro = !tDentro;
  g += pol(topoInteiro ? [[x0, yT], [x0 + dx, yT + dy], [x1 + dx, yT + dy], [x1, yT]] : [[x0 + t, yT], [x0 + t + dx, yT + dy], [x1 - t + dx, yT + dy], [x1 - t, yT]], topoAm ? AM : B, topoAm ? AMs : F);
  if (!topoInteiro) { g += pol([[x0, yT], [x0 + dx, yT + dy], [x0 + t + dx, yT + dy], [x0 + t, yT]], B); g += pol([[x1 - t, yT], [x1 - t + dx, yT + dy], [x1 + dx, yT + dy], [x1, yT]], B); }
  // piso interno (face de cima da base)
  g += pol([[x0 + t, yB - t], [x0 + t + dx, yB - t + dy], [x1 - t + dx, yB - t + dy], [x1 - t, yB - t]], ehBase ? AM : '#E9ECE9', ehBase ? AMs : '#b8bdb9', ehBase ? 1 : .6);
  // frentes das peças (espessura visível)
  const frente = (x, y, w, h, am) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${am ? AM : B}" stroke="${am ? AMs : F}"/>`;
  g += frente(x0, latY1, t, latY0 - latY1, false) + frente(x1 - t, latY1, t, latY0 - latY1, false);
  g += ehBase ? frente(bDentro ? x0 + t : x0, yB - t, bDentro ? x1 - x0 - 2 * t : x1 - x0, t, true) : frente(x0, yB - t, x1 - x0, t, false);
  g += !ehBase ? frente(tDentro ? x0 + t : x0, yT, tDentro ? x1 - x0 - 2 * t : x1 - x0, t, true) : frente(x0, yT, x1 - x0, t, false);
  // lupa
  const jx = x0 + t / 2, jy = ehBase ? yB - t / 2 : yT + t / 2, cx = 50, cy = ehBase ? 72 : 52, R = 36, id = `jz${qual}${dentro ? 1 : 0}`;
  const k = 4, ox = cx - 6, oy = ehBase ? cy + 14 : cy - 14, T = t * k, dir = ehBase ? 1 : -1;
  // no zoom: lateral vertical à esquerda, peça horizontal (base/topo) saindo para a direita
  const latZ = dentro ? `<rect x="${ox - T}" y="${ehBase ? oy - 80 : oy - T}" width="${T}" height="${80 + T}" fill="${B}" stroke="${F}" stroke-width="1.4"/>` : `<rect x="${ox - T}" y="${ehBase ? oy - 80 : oy}" width="${T}" height="80" fill="${B}" stroke="${F}" stroke-width="1.4"/>`;
  const pecaZ = dentro ? `<rect x="${ox}" y="${ehBase ? oy - T : oy - T}" width="80" height="${T}" fill="${AM}" stroke="${AMs}" stroke-width="1.4"/>` : `<rect x="${ox - T - 20}" y="${ehBase ? oy : oy - T}" width="${100 + T}" height="${T}" fill="${AM}" stroke="${AMs}" stroke-width="1.4"/>`;
  g += `<path d="M${cx + R * 0.7} ${cy + dir * R * 0.7}Q${(cx + jx) / 2 + 10} ${jy + dir * 18} ${jx - 4} ${jy}" fill="none" stroke="#3B4FE0" stroke-width="1"/><circle cx="${jx}" cy="${jy}" r="6" fill="none" stroke="#3B4FE0" stroke-width="1.3"/>`;
  g += `<defs><clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath></defs><circle cx="${cx}" cy="${cy}" r="${R}" fill="#fff" stroke="#9aa1a6" stroke-width="1.2"/><g clip-path="url(#${id})">${latZ}${pecaZ}</g><circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#7a8388" stroke-width="1.6"/>`;
  return `<svg viewBox="0 0 200 124" aria-hidden="true">${g}</svg>`;
}
function cartoesJunta(m) {
  const kind = kindDe(m.tipo), ehNicho = kind === 'nichoDec';
  const cm = ehNicho ? null : construcaoDe(m.tipo);
  const efB = m.posBaseM || (ehNicho ? 'baixo' : (kind === 'torre' ? cm.posBase : cfgModulo(m, db.cfg)._posBase) || 'entre');
  const efT = m.posTopoM || (ehNicho ? 'cima' : (kind === 'torre' ? (cm.posReguaFrontal === 'cima' ? 'cima' : 'entre') : cfgModulo(m, db.cfg)._posTopo) || 'entre');
  const card = (k, v, nome, qual, dentro, ef) => `<button class="jt-card" data-junta="${k}" data-v="${v}" aria-pressed="${ef === v}">${ilusJunta(qual, dentro)}<span>${nome}</span></button>`;
  const pad = k => !ehNicho && m[k] ? `<button class="jt-pad" data-junta="${k}" data-v="">Voltar ao padrão da construção</button>` : '';
  return `<div class="jt"><span class="jt-r">Posição da Base${!ehNicho && !m.posBaseM ? ' <small>(padrão da construção)</small>' : ''}</span><div class="jt-cards">${card('posBaseM', 'entre', 'Base Por Dentro da Lateral', 'base', true, efB)}${card('posBaseM', 'baixo', 'Base Por Baixo da Lateral', 'base', false, efB)}</div>${pad('posBaseM')}
    <span class="jt-r">Posição do Topo${!ehNicho && !m.posTopoM ? ' <small>(padrão da construção)</small>' : ''}</span><div class="jt-cards">${card('posTopoM', 'entre', 'Topo Por Dentro da Lateral', 'topo', true, efT)}${card('posTopoM', 'cima', 'Topo Por Cima da Lateral', 'topo', false, efT)}</div>${pad('posTopoM')}
    <p class="muted small">Por dentro: a base (ou o topo) fica entre as laterais e encurta 2 × a espessura; as laterais ficam na altura total. Por baixo/por cima: a peça fica inteira e as laterais encurtam a espessura.</p></div>`;
}
function edMm(k, r) { return `<label class="f"><span>${r}</span><div class="in-mm"><input class="in" data-e="${k}" inputmode="numeric" value="${editTmp[k]}"></div></label>`; }
const ICO_DIM = {
  L:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="6" y="4" width="12" height="11" rx="1"/><path d="M4 20h16M6 18l-2 2 2 2M18 18l2 2-2 2"/></svg>',
  A:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="9" y="5" width="11" height="14" rx="1"/><path d="M4 4v16M2 6l2-2 2 2M2 18l2 2 2-2"/></svg>',
  P:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 9l5-4h9v9l-5 4H5z"/><path d="M14 18V9H5M14 9l5-4M16 21l4-4"/></svg>',
};
ICO_DIM.L2 = ICO_DIM.L;
function edIlustracao(m) {
  const k = kindDe(m.tipo);
  const L = `<g font-size="9" font-weight="700" fill="#fff" text-anchor="middle">`;
  const badge = (x, y, t, c) => `<circle cx="${x}" cy="${y}" r="7" fill="${c}"/><text x="${x}" y="${y + 3}" ${''}>${t}</text>`;
  const caixa = `<path d="M40 50l70-22 50 16-70 22z" fill="#F4F5F3" stroke="#4a5258"/><path d="M40 50v80l50 18V66z" fill="#E7E9E6" stroke="#4a5258"/><path d="M90 66l70-22v80l-70 24z" fill="#FBFBFA" stroke="#4a5258"/>
    ${k === 'caixa' && !m.portas ? '<path d="M98 72l54-17v62l-54 19z" fill="#E2E5E2" stroke="#4a5258"/>' : ''}`;
  return `<svg viewBox="0 0 200 175" class="edt-ilu" role="img" aria-label="Largura, altura e profundidade">${caixa}
    <path d="M40 40l70-22" stroke="${COR_DIM.L}" stroke-dasharray="3 2"/><path d="M118 20l46 14" stroke="${COR_DIM.P}" stroke-dasharray="3 2"/><path d="M28 54v80" stroke="${COR_DIM.A}" stroke-dasharray="3 2"/>
    ${L}${badge(75, 29, 'L', COR_DIM.L)}${badge(141, 27, 'P', COR_DIM.P)}${badge(28, 94, 'A', COR_DIM.A)}</g>
    <text x="125" y="104" font-size="7" fill="#7a8388" text-anchor="middle">* Meramente ilustrativo</text></svg>`;
}
function edDesenho(m) {
  const cfg = cfgModulo(m, db.cfg), k = kindDe(m.tipo), T = TIPOS[m.tipo] || {}, t = +m.esp || 15;
  const isPortaAv = k === 'avulsa' && (T.estiloFrente || T.correr);
  let W = isPortaAv ? m.A : m.L, H = isPortaAv ? m.L : m.A;
  if (k === 'nichoDec') { const bb = nichoBBox(m); W = Math.round(bb.w); H = Math.round(bb.h); }
  if (k === 'cama') H = m.A;
  const RD = k === 'caixa' ? cfg._rodape : null, hReg = k === 'caixa' && !RD ? alturaReguas(m, cfg) : 0, hRod = RD ? RD.h : 0;
  const Htot = H + hReg, pad = Math.max(W, Htot) * 0.16 + 60;
  const Y = y => Htot - y; // y de baixo para cima
  const r = (x, y, w, h, cls) => w > 0 && h > 0 ? `<rect x="${x.toFixed(1)}" y="${Y(y + h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" class="${cls}"/>` : '';
  let g = '', vaosSel = [];
  if (k === 'caixa') {
    const y0 = hReg + hRod, A = m.A - hRod, tl = cfg._lateralDupla ? 2 * t : t;
    if (hReg) g += r(cfg.afastReguaLat, 0, W - 2 * cfg.afastReguaLat, hReg, 'dz-rod');
    if (hRod) g += r(0, hReg, W, hRod, 'dz-rod');
    const temBase = m.aberto !== 'base', temTopo = m.aberto !== 'topo';
    g += r(0, y0, W, A, 'dz-int');
    const bBx = cfg._posBase === 'baixo' && temBase, tCx = cfg._posTopo === 'cima' && temTopo, yl0 = y0 + (bBx ? t : 0), hl = A - (bBx ? t : 0) - (tCx ? t : 0);
    g += r(0, yl0, tl, hl, 'dz-cx') + r(W - tl, yl0, tl, hl, 'dz-cx');
    if (temBase) g += bBx ? r(0, y0, W, t, 'dz-cx') : r(tl, y0, W - 2 * tl, t, 'dz-cx');
    if (temTopo) g += tCx ? r(0, y0 + A - t, W, t, 'dz-cx') : r(tl, y0 + A - t, W - 2 * tl, t, 'dz-cx');
    const fr = frentesModulo({...m, A}, cfg), temP = fr.frentes.some(f => f.tipo === 'porta');
    const yb = temBase ? t : 0, LDd = layoutDiv(arvoreDiv(m), tl, y0 + yb, W - 2 * tl, A - yb - (temTopo ? t : 0), t, 'r');
    LDd.vert.forEach(d => { g += r(d.x, d.y, d.w, d.h, d.rec ? 'dz-cx dz-rec' : 'dz-cx'); });
    LDd.horiz.forEach(d => { g += d.tp === 'fixa' ? r(d.x, d.y, d.w, d.h, 'dz-cx') : r(d.x + 2, d.y, d.w - 4, d.h, 'dz-cx dz-prat'); });
    vaosSel = LDd.vaos;
    const gi = temP ? (m.gavInt || 0) : 0;
    for (let i = 0; i < gi; i++) g += r(tl + 30, y0 + t + 10 + i * 160, W - 2 * tl - 60, 140, 'dz-gi');
    if (edUI.frentes) {
      const portas = fr.frentes.filter(f => f.tipo === 'porta'), n = portas.length;
      fr.frentes.forEach(f => {
        g += r(f.x, y0 + f.y, f.w, f.h, f.tipo === 'gaveta' ? 'dz-fr' : 'dz-fr');
        if (f.tipo === 'gaveta') { const cx = f.x + f.w / 2, cy = Y(y0 + f.y + f.h - Math.min(40, f.h / 3)); g += `<line x1="${cx - Math.min(80, f.w / 4)}" x2="${cx + Math.min(80, f.w / 4)}" y1="${cy}" y2="${cy}" class="dz-pux"/>`; }
        else {
          const i = portas.indexOf(f), dir = f.correr ? i % 2 === 0 : n === 1 ? !edUI.esp : i < n / 2;
          const px = dir ? f.x + f.w - 40 : f.x + 40, ly = Math.min(160, f.h / 5), cy = y0 + (H > 1200 ? Math.min(f.y + f.h / 2 + 300, f.y + f.h - 200) : f.y + f.h / 2);
          g += `<line x1="${px}" x2="${px}" y1="${Y(cy + ly / 2)}" y2="${Y(cy - ly / 2)}" class="dz-pux"/>`;
        }
      });
    }
    const arvD = arvoreDiv(m);
    vaosSel.forEach(v => {
      const it = (noDiv(arvD, v.cam) || {}).int; if (!it) return;
      const n = Math.max(1, it.n || 1), cx = v.x + v.w / 2;
      if (it.k === 'gaveteiro') { const hf = (v.h - 6 - 3 * (n - 1)) / n; for (let i = 0; i < n; i++) { const yy = v.y + 3 + i * (hf + 3); g += r(v.x + 3, yy, v.w - 6, hf, 'dz-fr dz-int-fr'); g += `<line x1="${cx - Math.min(70, v.w / 4)}" x2="${cx + Math.min(70, v.w / 4)}" y1="${Y(yy + hf - Math.min(30, hf / 3))}" y2="${Y(yy + hf - Math.min(30, hf / 3))}" class="dz-pux"/>`; } }
      else if (it.k === 'gavInt' || it.k === 'sapateira') { const hh = it.k === 'sapateira' ? 90 : 140, passo = Math.min((v.h - 10) / n, hh + 40); for (let i = 0; i < n; i++) g += r(v.x + 20, v.y + 8 + i * passo, v.w - 40, Math.min(hh, passo - 10), 'dz-gi'); }
      else if (it.k === 'forno' || it.k === 'micro') { const fo = it.k === 'forno', ww = Math.min(v.w - 30, fo ? 595 : 510), hh = Math.min(v.h - 30, fo ? 590 : 300); g += r(cx - ww / 2, v.y + 10, ww, hh, 'dz-ap') + r(cx - ww / 2 + ww * 0.08, v.y + 10 + hh * 0.12, ww * (fo ? 0.84 : 0.62), hh * 0.62, 'dz-vid') + `<text x="${cx}" y="${Y(v.y + 10 + hh * 0.5)}" class="dz-tx dz-txc" style="font-size:${Math.max(24, Math.min(60, ww / 6))}px">${fo ? 'forno' : 'micro-ondas'}</text>`; }
      else if (it.k === 'cabideiro') { const yy = v.y + v.h - Math.min(80, v.h * 0.15); g += `<line x1="${v.x + 8}" x2="${v.x + v.w - 8}" y1="${Y(yy)}" y2="${Y(yy)}" class="dz-cab"/>` + r(v.x, yy - 10, 14, 30, 'dz-cx') + r(v.x + v.w - 14, yy - 10, 14, 30, 'dz-cx'); }
      else if (it.k === 'tempero') { g += r(v.x + 3, v.y + 3, v.w - 6, v.h - 6, 'dz-fr dz-int-fr') + `<line x1="${cx}" x2="${cx}" y1="${Y(v.y + v.h - 40)}" y2="${Y(v.y + v.h - 40 - Math.min(160, v.h / 4))}" class="dz-pux"/>`; }
    });
    if (edUI.frentes) [...vaosSel, ...Object.entries(LDd.nos || {}).map(([cam, b]) => ({cam, ...b}))].forEach(v => {
      const pt = (noDiv(arvD, v.cam) || {}).porta; if (!pt) return;
      const n = Math.max(1, pt.n || 1), gp = 3, x0 = v.x - t / 2 + 2, y00 = v.y - t / 2 + 2, W0 = v.w + t - 4, H0 = v.h + t - 4;
      const quadros = [];
      if (pt.cat === 'bascula') { const h = (H0 - gp * (n - 1)) / n; for (let i = 0; i < n; i++) quadros.push([x0, y00 + i * (h + gp), W0, h]); }
      else if (pt.cat === 'correr') { const tr = 20, w = (W0 + (n - 1) * tr) / n; for (let i = 0; i < n; i++) quadros.push([x0 + i * (w - tr), y00, w, H0]); }
      else { const w = (W0 - gp * (n - 1)) / n; for (let i = 0; i < n; i++) quadros.push([x0 + i * (w + gp), y00, w, H0]); }
      quadros.forEach(([x, y, w, h], i) => {
        g += r(x, y, w, h, 'dz-fr dz-pv' + (pt.est === 'aluminio' ? ' dz-alu' : ''));
        const e = pt.est, mg = Math.min(60, w / 5, h / 5);
        if (e === 'provencal' || e === 'provencalUsinado') g += r(x + mg, y + mg, w - 2 * mg, h - 2 * mg, 'dz-est');
        if (e === 'aluminio') g += r(x + 22, y + 22, w - 44, h - 44, 'dz-vidro');
        if (e === 'ripaUsinada' || e === 'ripaLarga') { const pa = e === 'ripaLarga' ? 120 : 30; for (let xx = x + pa; xx < x + w - 4; xx += pa) g += `<line x1="${xx}" x2="${xx}" y1="${Y(y + h)}" y2="${Y(y)}" class="dz-ln"/>`; }
        if (e === 'veneziana') for (let yy = y + mg; yy < y + h - mg; yy += 35) g += `<line x1="${x + mg}" x2="${x + w - mg}" y1="${Y(yy)}" y2="${Y(yy)}" class="dz-ln"/>`;
        if (e === 'palha') g += `<rect x="${x + mg}" y="${Y(y + h - mg)}" width="${w - 2 * mg}" height="${h - 2 * mg}" class="dz-palha"/>`;
        if (pt.var === 'toque') return;
        if (pt.cat === 'bascula') { const cx = x + w / 2, yy = y + Math.min(40, h / 4); g += `<line x1="${cx - Math.min(70, w / 4)}" x2="${cx + Math.min(70, w / 4)}" y1="${Y(yy)}" y2="${Y(yy)}" class="dz-pux"/>`; }
        else { const dir = pt.cat === 'correr' ? i % 2 === 0 : n === 1 ? pt.lado !== 'dir' : i < n / 2, px = dir ? x + w - 35 : x + 35, ly = Math.min(160, h / 5), cy = y + h / 2; g += `<line x1="${px}" x2="${px}" y1="${Y(cy + ly / 2)}" y2="${Y(cy - ly / 2)}" class="dz-pux"/>`; }
      });
    });
    if (edUI.aba === 'div' || edUI.aba === 'int' || edUI.aba === 'por') vaosSel.forEach(v => { const sel = edUI.sel === v.cam; g += `<rect x="${v.x.toFixed(1)}" y="${Y(v.y + v.h).toFixed(1)}" width="${Math.max(1, v.w).toFixed(1)}" height="${Math.max(1, v.h).toFixed(1)}" class="dz-vao${sel ? ' sel' : ''}" data-vao="${v.cam}"><title>${edUI.aba === 'int' ? 'Clique para colocar gaveteiro, forno, cabideiro…' : edUI.aba === 'por' ? 'Clique para colocar porta neste vão' : 'Clique para dividir este vão'}</title></rect>${sel ? `<circle cx="${(v.x + v.w / 2).toFixed(1)}" cy="${Y(v.y + v.h / 2).toFixed(1)}" r="${Math.max(6, Math.min(v.w, v.h) * 0.025).toFixed(1)}" class="dz-ponto"/>` : ''}`; });
  } else if (k === 'torre') {
    g += r(0, 0, W, H, 'dz-int') + r(0, 0, t, H, 'dz-cx') + r(W - t, 0, t, H, 'dz-cx') + r(t, 0, W - 2 * t, t, 'dz-cx') + r(t, H - t, W - 2 * t, t, 'dz-cx');
    if (T.geladeira) { const hN = m.nichoSup || 400; g += r(t, H - hN, W - 2 * t, t, 'dz-cx'); if (edUI.frentes && m.portas) { const n = m.portas, w = (W - 4 - 3 * (n - 1)) / n; for (let i = 0; i < n; i++) g += r(2 + i * (w + 3), H - hN + 2, w, hN - 4, 'dz-fr'); } g += `<text x="${W / 2}" y="${Y((H - hN) / 2)}" class="dz-tx">vão da geladeira</text>`; }
    else {
      const y1 = m.altInf ?? 800, y2 = y1 + (m.altForno || 600), y3 = y2 + (m.altMicro || 450);
      [y1, y2, y3].forEach(y => { g += r(t, y - t, W - 2 * t, t, 'dz-cx'); });
      g += r(t + 20, y1 + 20, W - 2 * t - 40, (m.altForno || 600) - t - 40, 'dz-ap') + `<text x="${W / 2}" y="${Y(y1 + (m.altForno || 600) / 2)}" class="dz-tx dz-txc">forno</text>`;
      g += r(t + 50, y2 + 50, W - 2 * t - 100, (m.altMicro || 450) - t - 100, 'dz-ap') + `<text x="${W / 2}" y="${Y(y2 + (m.altMicro || 450) / 2)}" class="dz-tx dz-txc">micro-ondas</text>`;
      if (edUI.frentes) {
        if (m.infTipo === 'gav' && m.gav) { const h = (y1 - 4) / m.gav; for (let i = 0; i < m.gav; i++) g += r(2, 2 + i * h, W - 4, h - 3, 'dz-fr'); }
        else g += r(2, 2, W - 4, y1 - 4, 'dz-fr');
        if (H - y3 > 60) g += r(2, y3 + 2, W - 4, H - y3 - 4, 'dz-fr');
      }
    }
  } else if (k === 'nichoDec') {
    const poly = (pts, cls) => `<polygon points="${pts.map(p => `${p[0].toFixed(1)},${Y(p[1]).toFixed(1)}`).join(' ')}" class="${cls}"/>`;
    const rotN = f => f.ret ? `<text x="${(f.x + f.w / 2).toFixed(1)}" y="${Y(f.y + f.h / 2).toFixed(1)}" class="dz-tx dz-rotn" style="font-size:${Math.max(18, Math.min(f.w, f.h) * 0.16).toFixed(0)}px" dominant-baseline="middle">${fmtN(Math.round(f.w))} × ${fmtN(Math.round(f.h))}</text>` : '';
    const juntas = f => { if (!f.ret) return ''; const bB = (m.posBaseM || 'baixo') === 'baixo', tC = (m.posTopoM || 'cima') === 'cima', ln = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${Y(y1)}" x2="${x2}" y2="${Y(y2)}" class="dz-junta"/>`;
      return (bB ? ln(f.x + t, f.y + t, f.x + t, f.y + t) + ln(f.x, f.y + t, f.x + f.w, f.y + t) : ln(f.x + t, f.y, f.x + t, f.y + t) + ln(f.x + f.w - t, f.y, f.x + f.w - t, f.y + t)) + (tC ? ln(f.x, f.y + f.h - t, f.x + f.w, f.y + f.h - t) : ln(f.x + t, f.y + f.h, f.x + t, f.y + f.h - t) + ln(f.x + f.w - t, f.y + f.h, f.x + f.w - t, f.y + f.h - t)); };
    nichoFormas(m).forEach(f => { g += ''; if (f.zig) { f.placas.forEach(pl => { g += r(pl.x, pl.y, pl.w, pl.h, 'dz-cx'); }); return; } g += poly(f.pts, 'dz-cx') + poly(offsetPoligono(f.pts, t), m.fundo ? 'dz-int' : 'dz-int dz-vazado'); (f.divs || []).forEach(dv => { g += r(f.x + dv.x, f.y + dv.y, dv.w, dv.h, 'dz-cx'); }); g += juntas(f); if (nichoFormas(m).length > 1) g += rotN(f); });
  } else if (k === 'painel') {
    const G = geoPainel(m, db.cfg);
    g += r(0, 0, W, H, 'dz-fr');
    (G.vX || []).forEach(x => { g += `<line x1="${x}" x2="${x}" y1="0" y2="${H}" class="dz-fz"/>`; });
    (G.hY || []).forEach(y => { g += `<line x1="0" x2="${W}" y1="${Y(y)}" y2="${Y(y)}" class="dz-fz"/>`; });
    (G.ripas || []).forEach(rp => { g += r(rp.x, 0, rp.w, H, 'dz-cx'); });
  } else if (k === 'mesa') {
    g += r(0, H - t, W, t, 'dz-cx') + r(0, 0, t, H - t, 'dz-cx') + r(W - t, 0, t, H - t, 'dz-cx') + r(t, H - t - 300, W - 2 * t, 300, 'dz-int');
  } else g += r(0, 0, W, H, isPortaAv || T.frente || k === 'gaveta' ? 'dz-fr' : 'dz-cx');
  // cotas
  const off = Math.max(W, Htot) * 0.07 + 20, fs = Math.max(W, Htot) * 0.045 + 10, rb = fs * 0.75;
  const dimL = k === 'cama' ? 'L' : (isPortaAv ? 'A' : 'L'), dimA = isPortaAv ? 'L' : 'A';
  const cota = `<g class="dz-cota" style="--c:${COR_DIM[dimL]}"><path d="M0 ${Htot + off * 0.6}v${off * 0.8}M${W} ${Htot + off * 0.6}v${off * 0.8}M0 ${Htot + off}H${W}"/>
      <text x="${W / 2}" y="${Htot + off - fs * 0.25}" font-size="${fs}">${fmtN(W)}</text><circle cx="${W / 2}" cy="${Htot + off + rb * 1.8}" r="${rb}"/><text class="b" x="${W / 2}" y="${Htot + off + rb * 2.15}" font-size="${rb * 1.1}">${dimL}</text></g>
    <g class="dz-cota" style="--c:${COR_DIM[dimA]}"><path d="M${W + off * 0.6} 0h${off * 0.8}M${W + off * 0.6} ${H}h${off * 0.8}M${W + off} 0V${H}"/>
      <text x="${W + off + fs * 0.3}" y="${H / 2 + fs * 0.35}" font-size="${fs}" text-anchor="start">${fmtN(H)}</text><circle cx="${W + off + fs * 0.6 + String(fmtN(H)).length * fs * 0.62 + rb}" cy="${H / 2}" r="${rb}"/><text class="b" x="${W + off + fs * 0.6 + String(fmtN(H)).length * fs * 0.62 + rb}" y="${H / 2 + rb * 0.38}" font-size="${rb * 1.1}">${dimA}</text></g>
    ${m.L2 && (k === 'cantoL' || T.emL) ? `<text x="${W / 2}" y="${-off * 0.4}" font-size="${fs * 0.8}" class="dz-tx" fill="${COR_DIM.L2}">Lado B: ${fmtN(m.L2)} mm</text>` : ''}`;
  const folgaPop = edUI.aba === 'div' && k === 'caixa' ? (Htot + 2 * pad) * 0.22 : 0;
  const vbW = W + 2 * pad + fs * 4, vbH = Htot + 2 * pad + folgaPop, z = edUI.zoom;
  const cx = W / 2 + fs * 2, cy = Htot / 2 - folgaPop / 2, w2 = vbW / z, h2 = vbH / z;
  return `<svg viewBox="${(cx - w2 / 2).toFixed(1)} ${(cy - h2 / 2).toFixed(1)} ${w2.toFixed(1)} ${h2.toFixed(1)}" class="edt-svg" role="img" aria-label="Vista de frente do módulo">
    <g style="stroke-width:${Math.max(W, Htot) / 260}px"${edUI.esp ? ` transform="translate(${W} 0) scale(-1 1)"` : ''}>${g}</g>${cota}</svg>`;
}
function edResumo(m) {
  let r; try { r = gerarModulo(m, db.cfg); } catch (e) { r = {pecas:[], avisos:['Não consegui gerar as peças.']}; }
  const pecas = r.pecas || [], area = pecas.reduce((s, p) => s + p.c * p.l * p.q, 0) / 1e6, f = r.ferr || {};
  const ferr = [[f.dob, 'dobradiça'], [f.corr, 'par de corrediças', 'pares de corrediças'], [f.pux, 'puxador'], [f.pit, 'pitão', 'pitões']].filter(x => x[0]).map(x => plural(x[0], x[1], x[2])).join(', ');
  return `<div class="edt-res">
    <div class="edt-kpis"><div><span>Peças</span><b>${pecas.reduce((s, p) => s + p.q, 0)}</b></div><div><span>Área de MDF</span><b>${fmtN(area, 2)} m²</b></div><div><span>Ferragens</span><b>${ferr || 'nenhuma'}</b></div></div>
    ${(r.avisos || []).length ? `<div class="aviso">${r.avisos.map(esc).join('<br>')}</div>` : ''}
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Peça</th><th>Qtd</th><th>Comp. × Larg. (mm)</th><th>Material</th></tr></thead><tbody>
    ${pecas.map(p => `<tr><td>${esc(p.nome)}</td><td>${p.q}</td><td>${fmtN(p.c, 1)} × ${fmtN(p.l, 1)}</td><td>${esc(p.mat || '')}</td></tr>`).join('')}</tbody></table></div></div>`;
}

/* ---------- etapa Ambiente 3D do editor: coloca o móvel num cômodo decorado ---------- */
const SALAS3 = {
  quarto:{nome:'Quarto', ic:'🛏️', sala:{L:4000, P:3800, H:2700, piso:'madeira', parede:'#E8DCCB'}, dec:['camaCasalD', 'tapete', 'luminariaPiso', 'quadro', 'plantaVaso', 'poltrona', 'plafon']},
  sala:{nome:'Sala', ic:'🛋️', sala:{L:5000, P:4500, H:2700, piso:'carvalho', parede:'#EDEDEA'}, dec:['sofa3', 'tapete', 'mesaCentro', 'rack', 'tv55', 'plantaVaso', 'quadro', 'pendente']},
  cozinha:{nome:'Cozinha', ic:'🍳', sala:{L:4000, P:3500, H:2700, piso:'porcelanato', parede:'#F6F1E7'}, dec:['geladeira', 'mesaRedonda', 'cadeira', 'cadeira', 'pendente', 'plantaVaso']},
  banheiro:{nome:'Banheiro', ic:'🛁', sala:{L:2600, P:2800, H:2600, piso:'cimento', parede:'#DDE3E6'}, dec:['vaso', 'box', 'chuveiro', 'tapete', 'espelhoRedondo', 'portaToalha']},
  escritorio:{nome:'Escritório', ic:'💻', sala:{L:3500, P:3200, H:2700, piso:'carvalho', parede:'#CFD6CF'}, dec:['mesaMetalon', 'cadeira', 'notebook', 'luminariaPiso', 'plantaVaso', 'quadro']},
  lavanderia:{nome:'Lavanderia', ic:'🧺', sala:{L:2800, P:2400, H:2600, piso:'porcelanato', parede:'#F2F2F0'}, dec:['lavaRoupa', 'tanque', 'cestoAramado', 'plantaVaso']},
  vazio:{nome:'Só o cômodo', ic:'⬜', sala:{L:4000, P:3500, H:2700, piso:'madeira', parede:'#EDEDEA'}, dec:[]},
};
function edAmb3D(m) {
  const a = ambAtual(), outros = a.modulos.filter(x => x.id !== editId).length, dec = (a.decor || []).length;
  const sug = /roupeiro|guarda|armGiro|armCorrer|cama|painel|cab/i.test(m.tipo + m.nome) ? 'quarto' : /balcao|aereo|torre|cozinha/i.test(m.tipo + m.nome) ? 'cozinha' : /mesa|escrit/i.test(m.tipo + m.nome) ? 'escritorio' : /banh|cuba/i.test(m.nome) ? 'banheiro' : 'sala';
  const sel = edUI.sala3 || sug; edUI.sala3 = sel;
  return `<div class="edt-card edt-estreito edt-amb3">
    <h3>Coloque o móvel em um ambiente</h3>
    <p class="muted">Escolha o cômodo: o app monta a sala em 3D com piso, paredes e móveis de decoração, coloca o <b>${esc(m.nome)}</b> encostado na parede e abre o Ambiente 3D. Lá você arrasta, gira, troca e adiciona o que quiser (Decorar → até a sua própria foto).</p>
    <div class="amb3-grade">${Object.entries(SALAS3).map(([k, v]) => `<button class="amb3-op" data-sala3="${k}" aria-pressed="${sel === k}"><span class="amb3-ic">${v.ic}</span><b>${v.nome}</b><small>${v.dec.length ? v.dec.map(d => (DECOR_DEF[d] || {}).nome).filter(Boolean).slice(0, 4).join(', ') + (v.dec.length > 4 ? '…' : '') : 'Sem decoração, para você montar'}</small></button>`).join('')}</div>
    ${outros || dec ? `<p class="aviso-leve">O ambiente “${esc(a.nome)}” já tem ${plural(outros, 'outro módulo', 'outros módulos')}${dec ? ` e ${plural(dec, 'decoração', 'decorações')}` : ''}. Eles continuam lá; o app só acrescenta os móveis de decoração que ainda não existem.</p>` : ''}
    <div class="edt-res-acoes"><button class="btn" id="edAbrir3D">Colocar no ${esc(SALAS3[sel].nome.toLowerCase())} e abrir o Ambiente 3D</button></div>
    <p class="muted small">Quando terminar, use “Voltar ao módulo” no alto do Ambiente 3D para seguir para o Plano de Corte.</p>
  </div>`;
}
function colocarNoAmbiente(m, salaK) {
  const a = ambAtual(), cfgS = SALAS3[salaK] || SALAS3.vazio;
  // grava o módulo no ambiente (vira edição dali em diante)
  const novo = !editId;
  if (novo) { a.modulos.push(m); editId = m.id; } else { const i = a.modulos.findIndex(x => x.id === editId); if (i >= 0) a.modulos[i] = m; else a.modulos.push(m); }
  const primeiroUso = !a.sala || (!a.decor || !a.decor.length) && a.modulos.length <= 1;
  if (primeiroUso) a.sala = {...cfgS.sala};
  const S = salaDe(a);
  if (m.cx == null) { const w = kindDe(m.tipo) === 'nichoDec' ? nichoBBox(m).w : (+m.L || 600), d = +m.P || 400; m.cx = Math.round(-S.L / 2 + Math.min(w / 2 + 200, S.L / 2)); m.cz = Math.round(d / 2); m.rot = 0; S.L = Math.max(S.L, Math.ceil((w + 1200) / 100) * 100); }
  mudou();
  const voltarId = m.id;
  fecharEditor();
  abrirAmb3D();
  A3.voltarModulo = voltarId;
  const ja = new Set((a.decor || []).map(d => d.dk));
  let n = 0; const contagem = {};
  cfgS.dec.forEach(k => { contagem[k] = (contagem[k] || 0) + 1; const tem = (a.decor || []).filter(d => d.dk === k).length; if (DECOR_DEF[k] && tem < contagem[k]) { adicionarDecor(k, true); n++; } });
  A3.sel = voltarId; montarAmb3D(); botaoVoltarModulo();
  toast(n ? `${cfgS.nome} montado com ${plural(n, 'item', 'itens')} de decoração. Arraste para arrumar.` : 'Móvel colocado no ambiente.');
}
function botaoVoltarModulo() {
  const topo = document.querySelector('.a3-topo'); if (!topo) return;
  let b = topo.querySelector('#a3VoltaMod');
  if (!A3.voltarModulo) { b?.remove(); return; }
  if (!b) { b = document.createElement('button'); b.id = 'a3VoltaMod'; b.className = 'a3-volta-mod'; topo.insertBefore(b, topo.querySelector('.a3-esp')); b.addEventListener('click', () => { const id = A3.voltarModulo; A3.voltarModulo = null; fecharAmb3D(); if (ambAtual().modulos.some(x => x.id === id)) { abrirEditor(id); edUI.passo = 'corte'; renderEditor(); } }); }
  b.textContent = '← Voltar ao módulo (Plano de Corte)';
}


/* ---------- manual de montagem em PDF ---------- */
let RMAN = null;
function imagemModulo(m, opt = {}) {
  if (typeof THREE === 'undefined') return null;
  const W = opt.w || 1100, H = opt.h || 800;
  try {
    if (!RMAN) { const r = new THREE.WebGLRenderer({antialias:true, preserveDrawingBuffer:true}); r.setPixelRatio(1); r.outputEncoding = THREE.sRGBEncoding; const sc = new THREE.Scene(); sc.background = new THREE.Color('#ffffff'); sc.add(new THREE.HemisphereLight(0xffffff, 0x77736a, 0.6)); const d1 = new THREE.DirectionalLight(0xffffff, 0.75); d1.position.set(-3, 5, 4); sc.add(d1); const d2 = new THREE.DirectionalLight(0xffffff, 0.25); d2.position.set(4, 2, 2); sc.add(d2); RMAN = {r, sc, cam:new THREE.PerspectiveCamera(30, 1, 0.01, 100)}; }
    RMAN.r.setSize(W, H, false); RMAN.cam.aspect = W / H;
    const mp = mostrarPortas; mostrarPortas = opt.portas !== false;
    let g = null; try { g = moduloMesh(m, db.cfg); } finally { mostrarPortas = mp; }
    if (!g) return null;
    const raiz = new THREE.Group(); raiz.scale.setScalar(0.001); raiz.add(g); RMAN.sc.add(raiz); raiz.updateMatrixWorld(true);
    if (opt.explodir) {
      const bx0 = new THREE.Box3().setFromObject(raiz), c0 = bx0.getCenter(new THREE.Vector3()), k = opt.explodir;
      const itens = []; raiz.traverse(n => { if (n.isMesh || n.isLineSegments) itens.push(n); });
      itens.forEach(n => { const b = new THREE.Box3().setFromObject(n), c = b.getCenter(new THREE.Vector3()), d = c.sub(c0).multiplyScalar(k), wp = new THREE.Vector3(); n.getWorldPosition(wp); const alvo = wp.add(d); n.parent.worldToLocal(alvo); n.position.copy(alvo); });
      raiz.updateMatrixWorld(true);
    }
    if (opt.linhas) raiz.traverse(n => { if (n.isLineSegments) n.material = new THREE.LineBasicMaterial({color:0x2b3036}); });
    const bx = new THREE.Box3().setFromObject(raiz), ctr = bx.getCenter(new THREE.Vector3()), sz = bx.getSize(new THREE.Vector3());
    const cam = RMAN.cam, dir = new THREE.Vector3(opt.dx ?? -0.7, opt.dy ?? 0.45, 1).normalize(), raio = sz.length() / 2, dist = raio / Math.sin(cam.fov * Math.PI / 360) * 0.95;
    cam.position.copy(ctr).addScaledVector(dir, dist); cam.lookAt(ctr); cam.near = dist / 50; cam.far = dist * 5; cam.updateProjectionMatrix();
    RMAN.r.render(RMAN.sc, cam);
    let u = RMAN.r.domElement.toDataURL('image/jpeg', 0.9);
    if (opt.numerar && opt.numerar.length) {
      // liga cada chapa do 3D à peça numerada pelas medidas (espessura + as duas faces)
      const livres = opt.numerar.map(pc => ({...pc, dims:[Math.min(pc.c, pc.l), Math.max(pc.c, pc.l)], usado:false}));
      const marc = [];
      raiz.traverse(n => {
        if (!n.isMesh || !n.geometry || !n.geometry.parameters || n.geometry.parameters.width == null) return;
        const gp = n.geometry.parameters, sc = n.scale, d = [gp.width * Math.abs(sc.x), gp.height * Math.abs(sc.y), gp.depth * Math.abs(sc.z)].sort((a, b) => a - b);
        if (d[0] > 40) return;
        let melhor = null, nota = 1e9;
        livres.forEach(pc => { if (pc.usado) return; const sc2 = Math.abs(d[1] - pc.dims[0]) + Math.abs(d[2] - pc.dims[1]) + Math.abs(d[0] - (pc.esp || d[0])) * 2; if (sc2 < nota) { nota = sc2; melhor = pc; } });
        if (!melhor || nota > Math.max(45, 0.12 * (melhor.dims[0] + melhor.dims[1]))) return;
        melhor.usado = true;
        const b = new THREE.Box3().setFromObject(n), c = b.getCenter(new THREE.Vector3()).project(cam);
        if (c.z > 1) return;
        marc.push({n:melhor.n, x:(c.x + 1) / 2 * W, y:(1 - c.y) / 2 * H});
      });
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g2 = cv.getContext('2d');
      const im = RMAN.r.domElement; g2.drawImage(im, 0, 0, W, H);
      const R = Math.max(12, Math.round(W / 62)), feitos = [], cx0 = W / 2, cy0 = H / 2;
      marc.sort((a, b) => a.n - b.n).forEach(mk => {
        let x = mk.x, y = mk.y, tent = 0;
        const dx = x - cx0, dy = y - cy0, dl = Math.hypot(dx, dy) || 1;
        while (feitos.some(f => Math.hypot(f.x - x, f.y - y) < R * 2.1) && tent < 25) { x += dx / dl * R * 0.7 + (tent % 2 ? R * 0.5 : -R * 0.5); y += dy / dl * R * 0.7; tent++; }
        x = clamp(x, R + 2, W - R - 2); y = clamp(y, R + 2, H - R - 2);
        if (Math.hypot(x - mk.x, y - mk.y) > R * 0.8) { g2.strokeStyle = '#2b3036'; g2.lineWidth = Math.max(1, R / 10); g2.beginPath(); g2.moveTo(mk.x, mk.y); g2.lineTo(x, y); g2.stroke(); g2.fillStyle = '#2b3036'; g2.beginPath(); g2.arc(mk.x, mk.y, R / 5, 0, 7); g2.fill(); }
        g2.fillStyle = '#F2B807'; g2.strokeStyle = '#1E272D'; g2.lineWidth = Math.max(1.5, R / 8); g2.beginPath(); g2.arc(x, y, R, 0, 7); g2.fill(); g2.stroke();
        g2.fillStyle = '#1E272D'; g2.font = `bold ${Math.round(R * 1.05)}px Arial, sans-serif`; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(String(mk.n).padStart(2, '0'), x, y + 1);
        feitos.push({x, y});
      });
      u = cv.toDataURL('image/jpeg', 0.92);
      opt.marcados = marc.map(mk => mk.n);
    }
    RMAN.sc.remove(raiz); limparGrupo(raiz);
    return u;
  } catch (e) { console.error(e); return null; }
}
function passosMontagem(m) {
  const k = kindDe(m.tipo), cm = k === 'nichoDec' ? null : construcaoDe(m.tipo), cfg = k === 'caixa' ? cfgModulo(m, db.cfg) : null;
  const fix = NOME_FIX[(cm && cm.metodoFix) || 'parafuso'] || 'Parafuso';
  const bDentro = (m.posBaseM || (k === 'nichoDec' ? 'baixo' : cfg && cfg._posBase)) !== 'baixo', tDentro = (m.posTopoM || (k === 'nichoDec' ? 'cima' : cfg && cfg._posTopo)) !== 'cima';
  const arv = k === 'caixa' ? arvoreDiv(m) : null, LD = arv ? layoutDiv(arv, 0, 0, 1000, 1000, 15, 'r') : null;
  const nV = LD ? LD.vert.length : 0, nPF = LD ? LD.horiz.filter(d => d.tp === 'fixa').length : 0, nPR = LD ? LD.horiz.filter(d => d.tp !== 'fixa').length : 0;
  const txt = JSON.stringify(m.div || {}), gavVao = (txt.match(/"gaveteiro"/g) || []).length, portasVao = (txt.match(/"porta"/g) || []).length, cab = (txt.match(/"cabideiro"/g) || []).length;
  const P = [];
  const ini = ['Confira as peças', 'Separe as peças pela lista (o número de cada uma está na etiqueta ou gravado pela CNC). Confira medidas e quantidades antes de começar e trabalhe sobre uma superfície limpa e forrada para não riscar o MDF.'];
  const fim = ['Acabamento', 'Aperte todos os parafusos, tape furos aparentes com tapa-furos na cor do MDF e limpe com pano úmido (sem produtos abrasivos).'];
  const parede = m.pos === 'parede' ? [['Fixe na parede', `Marque a altura (${fmtN(m.elev || 0)} mm do chão), use nível e prenda com buchas 6 ou 8 e parafusos (ou suporte invisível / cantoneira). Confira a firmeza antes de carregar.`]] : [];
  if (k === 'painel') return [ini, ['Armação', 'Se o painel tem armação (réguas por trás), monte o quadro de réguas e prenda na parede com buchas e parafusos, no prumo e no nível. Use a mão amiga / régua facão quando houver.'], ['Painel e ripas', `Fixe ${/ripa/i.test(m.tipo) ? 'as ripas (ou a chapa ripada)' : 'o painel'} na armação por trás, com parafusos curtos ou cola PU, começando pelo centro e conferindo o alinhamento a cada peça. Nas chapas divididas, case bem as emendas.`], ...(TIPOS[m.tipo] && /cab/i.test(m.tipo) ? [['Cabeceira', 'A cabeceira fica apoiada no chão, atrás da cama: prenda no alto com cantoneira ou suporte para não tombar.']] : parede), fim];
  if (k === 'mesa') return [ini, ['Estrutura', 'Monte as laterais (pés) e a régua traseira/frontal formando a estrutura, com a mesa de cabeça para baixo sobre um pano. Confira o esquadro.'], ['Tampo', 'Apoie a estrutura no tampo virado e fixe por baixo com cantoneiras ou parafusos que não atravessem o tampo (comprimento menor que a espessura).'], ['Vire e nivele', 'Vire a mesa com ajuda de outra pessoa, coloque no lugar e regule os pés niveladores, se houver. Em mesa de parede, prenda a régua traseira na parede.'], fim];
  if (k === 'cama') return [ini, ['Caixa da cama', 'Monte as laterais, a cabeceira e a peseira formando o retângulo, com parafusos ou minifix nos cantos. Confira o esquadro pelas diagonais.'], ['Travessas e estrado', `Fixe as travessas internas de apoio${m.estrado !== false ? ' e coloque o estrado por cima, distribuindo as ripas por igual' : ''}.`], ['Colchão', 'Coloque o colchão e confira se não há folga ou ruído; reaperte os parafusos se precisar.'], fim];
  if (k === 'torre') return [ini, ['Monte a caixa', `Fixe as laterais na base e no topo (${fix.toLowerCase()}). Monte deitado e confira o esquadro.`], ['Nichos dos eletros', 'Coloque as divisórias dos nichos do forno e do micro-ondas nas alturas do desenho. Deixe a ventilação indicada pelo fabricante do eletrodoméstico (fundo aberto ou recorte atrás) e confira a medida do nicho com o aparelho.'], ['Fundo', 'Com a caixa no esquadro, fixe o fundo (onde houver).'], ...(m.infTipo === 'gav' ? [['Gavetas', 'Monte as caixas das gavetas, instale as corrediças no corpo e na gaveta e parafuse as frentes por dentro.']] : []), ['Portas', 'Instale as dobradiças e regule as portas alinhadas com as frentes vizinhas.'], ['Posicione e prenda', 'Leve a torre ao lugar, nivele e prenda na parede com cantoneira (torre alta tomba com facilidade).'], fim];
  if (k === 'cantoL') return [ini, ['Monte a caixa em L', 'Monte a base e o topo em L e fixe as laterais nas pontas. Monte deitado e confira o esquadro dos dois lados do L.'], ['Fundos e prateleiras', 'Fixe os dois fundos (um em cada parede do L) e apoie as prateleiras.'], ...(m.portas ? [['Portas do canto', 'As duas portas do canto se unem por dobradiça de canto (articulada): monte primeiro a dupla de portas e depois prenda no corpo, regulando para não bater.']] : []), ...(parede.length ? parede : [['Posicione e nivele', 'Encaixe o canto entre os módulos vizinhos, nivele e prenda nos vizinhos e/ou na parede.']]), fim];
  if (k === 'gaveta' || k === 'tempero') return [ini, ['Caixa da gaveta', 'Monte as laterais, a contra-frente e a traseira; encaixe o fundo no rasgo antes de fechar o último canto. Confira o esquadro.'], ['Corrediças', 'Instale as corrediças primeiro no móvel (todas na mesma altura, usando um gabarito) e depois na caixa da gaveta.'], ['Frente', 'Encaixe a gaveta, apoie a frente com calços para acertar as folgas e parafuse por dentro.'], fim];
  if (['avulsa', 'baseAv', 'tamburato', 'armacaoAv'].includes(k)) return [ini, ['Preparação', 'Confira se as bordas que ficam aparentes já estão com fita. Lixe levemente as quinas, se precisar.'], ['Fixação', k === 'tamburato' ? 'Monte o quadro interno, passe cola e feche com as duas capas, prensando até secar.' : k === 'armacaoAv' ? 'Monte o quadro de réguas com parafusos nos cantos e confira o esquadro antes de fixar.' : 'Fixe a peça no lugar indicado do projeto (com parafusos, cantoneiras, pitões ou cola, conforme o uso). Use os furos marcados pela CNC quando houver.'], fim];
  P.push(['Confira as peças', 'Separe as peças pela lista (o número de cada uma está na etiqueta ou gravado pela CNC). Confira medidas e quantidades antes de começar e trabalhe sobre uma superfície limpa e forrada para não riscar o MDF.']);
  if (k === 'nichoDec') {
    const T = TIPOS[m.tipo] || {};
    if (['casa', 'hex', 'los'].includes(T.estilo)) P.push(['Monte o contorno', 'Os lados têm as pontas em ângulo. Passe cola nas pontas, encoste os lados formando a figura e prenda com fita crepe ou cinta até a cola secar. Reforce com pinos ou grampos por trás.']);
    else if (T.estilo === 'zig') P.push(['Monte o zigue-zague', 'Comece pela prateleira de baixo. Parafuse as duas divisórias do primeiro vão nos furos marcados, apoie a prateleira seguinte por cima e parafuse. Repita nível por nível, conferindo o esquadro.']);
    else P.push(['Monte a caixa do nicho', `${bDentro ? 'A base fica por dentro das laterais: parafuse as laterais na base pelos furos das laterais.' : 'A base passa por baixo das laterais: apoie as laterais em cima da base e parafuse pelos furos da base.'} ${tDentro ? 'O topo fica por dentro das laterais.' : 'O topo passa por cima das laterais.'} Use os prefuros (Ø 4 mm) para não rachar o MDF.`]);
    if (m.fundo) P.push(['Coloque o fundo', 'Confira o esquadro medindo as duas diagonais (devem ser iguais) e fixe o fundo com pregos finos ou grampos a cada 10 cm.']);
    P.push(['Fixe na parede', `Marque a altura (${fmtN(m.elev || 0)} mm do chão até a base), use nível e prenda com buchas 6 ou 8 e parafusos, de preferência com suporte invisível ou cantoneira. Não carregue até conferir a fixação.`]);
  } else {
    P.push(['Monte a caixa', `Fixe as laterais na base e no topo (${fix.toLowerCase()}). ${bDentro ? 'Base por dentro das laterais.' : 'Base por baixo das laterais.'} ${tDentro ? 'Topo por dentro das laterais.' : 'Topo por cima das laterais.'} Monte com a caixa deitada e confira o esquadro pelas diagonais.`]);
    if (nV || nPF) P.push(['Divisórias fixas', `Coloque ${nV ? plural(nV, 'divisória em pé', 'divisórias em pé') : ''}${nV && nPF ? ' e ' : ''}${nPF ? plural(nPF, 'divisória deitada', 'divisórias deitadas') : ''}, nas posições do desenho técnico. Fixe pelas faces indicadas (parafuso por baixo/por cima ou pela lateral).`]);
    if (m.fundo !== false) P.push(['Fundo', `${cm && /rasgo/i.test(NOME_FIX[cm.tipoFundo] || cm.tipoFundo || '') ? 'Encaixe o fundo no rasgo antes de fechar a caixa.' : 'Com a caixa no esquadro, pregue ou grampeie o fundo.'} O fundo é o que trava o esquadro do móvel.`]);
    if (k === 'caixa' && cfg && (cfg._rodape || alturaReguas(m, cfg))) P.push(['Rodapé / base', 'Monte o rodapé (régua da frente, de trás e travessas) e fixe por baixo da caixa. Em piso irregular, use pés reguláveis ou calços.']);
    if (nPR || m.prat) P.push(['Prateleiras', `Coloque os pitões nos furos na altura desejada e apoie ${plural(nPR || m.prat, 'prateleira')}.`]);
    if (m.gav || m.gavInt || gavVao) P.push(['Gavetas', 'Monte as caixas das gavetas (laterais, contra-frente e traseira, com o fundo no rasgo). Instale as corrediças primeiro no corpo do móvel e depois na gaveta, todas na mesma altura. Por último, parafuse as frentes por dentro, regulando o alinhamento.']);
    if (cab) P.push(['Cabideiros', 'Fixe os suportes do tubo nas laterais do vão, a cerca de 5 a 7 cm do topo, e encaixe o tubo cortado na largura do vão.']);
    if (m.portas || portasVao) P.push(['Portas', 'Coloque as dobradiças nas portas (furo de caneco de 35 mm) e prenda os calços no corpo. Encaixe as portas e regule pelos três parafusos da dobradiça até ficarem alinhadas, com folgas iguais.']);
    if (m.pos === 'parede') P.push(['Fixação na parede', `Marque a altura (${fmtN(m.elev || 0)} mm do chão), use nível e prenda o módulo com buchas e parafusos (ou trilho/suporte de aéreo) antes de colocar portas e peso.`]);
    else P.push(['Posicione e nivele', 'Leve o móvel até o lugar, nivele e, se for alto, prenda na parede com cantoneira para não tombar.']);
  }
  P.push(['Acabamento', 'Aperte todos os parafusos, coloque os puxadores, tape furos aparentes com tapa-furos na cor do MDF e limpe com pano úmido (sem produtos abrasivos).']);
  return P;
}
function pdfManualMontagem(m, docExt, rotMod) {
  if (!window.jspdf || !CE.libera('Os PDFs')) return null;
  let r; try { r = gerarModulo(m, db.cfg); } catch (e) { return null; }
  const {jsPDF} = window.jspdf, doc = docExt || new jsPDF({unit:'mm', format:'a4'}), PW = 210, proj = projAtual();
  if (docExt) doc.addPage('a4', 'portrait');
  const pecas = r.pecas || [], f = r.ferr || {};
  // numeração igual à do DXF / plano de corte
  let numPorPeca = new Map();
  try { const gr = planoDoModulo(m); numerarPlano(gr); gr.forEach(g => g.chapas.forEach(ch => ch.pecas.forEach(p => { const k = `${p.nome}|${Math.round(p.cF ?? p.c)}|${Math.round(p.lF ?? p.l)}`; if (!numPorPeca.has(k)) numPorPeca.set(k, []); numPorPeca.get(k).push(String(p._n).padStart(2, '0')); }))); } catch (e) {}
  const numsDe = p => { const k = `${p.nome}|${Math.round(p.c)}|${Math.round(p.l)}`, kk = [...numPorPeca.keys()].find(x => x === k) || [...numPorPeca.keys()].find(x => { const [n, a, b] = x.split('|'); return n === p.nome && ((Math.abs(a - p.c) < 2 && Math.abs(b - p.l) < 2) || (Math.abs(a - p.l) < 2 && Math.abs(b - p.c) < 2)); }); if (!kk) return []; const arr = numPorPeca.get(kk), tira = arr.splice(0, Math.max(1, p.q || 1)); if (!arr.length) numPorPeca.delete(kk); return tira; };
  const rodape = () => { const n = doc.getNumberOfPages(); for (let i = 1; i <= n; i++) { doc.setPage(i); doc.setFontSize(7.5); doc.setTextColor(130); doc.text(`Corte Exato · Manual de montagem · ${String(m.nome).slice(0, 50)} · página ${i} de ${n}`, 12, 292); doc.setTextColor(0); } };
  const titulo = (t, y) => { doc.setFillColor(242, 184, 7); doc.rect(12, y - 5.5, 3, 7.5, 'F'); doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.text(t, 18, y); doc.setFont('helvetica', 'normal'); };
  // ---- capa
  doc.setFillColor(30, 39, 45); doc.rect(0, 0, PW, 40, 'F');
  doc.setTextColor(242, 184, 7); doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.text('CORTE EXATO', 12, 13);
  doc.setTextColor(255); doc.setFontSize(22); doc.text(rotMod || 'Manual de montagem', 12, 25);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(11); doc.text(String(m.nome).slice(0, 70), 12, 33); doc.setTextColor(0);
  const img = imagemModulo(m, {w:1100, h:850}), imgX = imagemModulo(m, {w:1100, h:850, explodir:0.45, portas:true});
  if (img) doc.addImage(img, 'JPEG', 12, 48, 90, 69.5);
  if (imgX) doc.addImage(imgX, 'JPEG', 108, 48, 90, 69.5);
  doc.setFontSize(8.5); doc.setTextColor(110); doc.text('Móvel montado', 57, 121, {align:'center'}); doc.text('Vista explodida', 153, 121, {align:'center'}); doc.setTextColor(0);
  let y = 132;
  const info = [['Projeto', proj ? proj.nome : ''], ['Cliente', proj && proj.cliente ? proj.cliente : '—'], ['Medidas', `${resumoCampos(m.tipo, m)} mm`], ['Material', `MDF ${m.esp} mm ${m.cor || ''}${m.corFrente && m.corFrente !== m.cor ? ` · frentes ${m.corFrente}` : ''}`], ['Peças', `${pecas.reduce((a, p) => a + p.q, 0)} peças`], ['Data', new Date().toLocaleDateString('pt-BR')]];
  info.forEach(([a, b], i) => { const x = 12 + (i % 2) * 95, yy = y + Math.floor(i / 2) * 11; doc.setFontSize(8.5); doc.setTextColor(110); doc.text(a, x, yy); doc.setTextColor(0); doc.setFontSize(11); doc.text(String(b).slice(0, 48), x, yy + 5); });
  y += 40;
  titulo('Ferramentas', y); y += 7; doc.setFontSize(10);
  ['Parafusadeira com bits Phillips', 'Broca de 3 a 4 mm e broca de parede (bucha 6/8)', 'Trena, esquadro e nível', 'Martelo (fundo) e cola branca', 'Chave Phillips para regulagem das dobradiças'].forEach(t => { doc.text('• ' + t, 16, y); y += 5.5; });
  y += 4; titulo('Ferragens e materiais', y); y += 7; doc.setFontSize(10);
  const juntas = pecas.filter(p => /lateral|base|topo|tampo|divis|prateleira do nicho|Nicho/i.test(p.nome) && !/gaveta|rodapé|fundo/i.test(p.nome)).reduce((a, p) => a + p.q, 0);
  const lista = [[f.dob, 'dobradiça(s) com calço'], [f.dob90, 'dobradiça(s) 90°'], [f.corr, 'par(es) de corrediças'], [f.pux, 'puxador(es)'], [f.pit, 'pitão(ões) de prateleira'], [f.pist, 'pistão(ões)'], [f.cab, 'cabideiro(s) com suportes'], [f.kitCorrer, 'kit(s) de porta de correr'], [Math.max(8, juntas * 4), 'parafusos 4,0 × 40 mm (aprox.)'], [kindDe(m.tipo) === 'nichoDec' || m.pos === 'parede' ? 4 : 0, 'buchas e parafusos para parede'], [pecas.some(p => /fundo/i.test(p.nome)) ? 1 : 0, 'pacote de pregos ou grampos para o fundo']].filter(x => x[0]);
  lista.forEach(([q, t]) => { doc.text(`• ${q} ${t}`, 16, y); y += 5.5; });
  // ---- peças
  doc.addPage(); y = 18; titulo('Peças', y); y += 4;
  doc.setFontSize(9); doc.setTextColor(110); doc.text('O número é o mesmo gravado na peça pela CNC e da etiqueta.', 18, y + 3); doc.setTextColor(0); y += 9;
  const col = [[12, 'Nº'], [40, 'Peça'], [118, 'Qtd'], [130, 'Medida (mm)'], [168, 'Material']];
  const cab = () => { doc.setFillColor(30, 39, 45); doc.rect(10, y - 4.5, 190, 7, 'F'); doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); col.forEach(([x, t]) => doc.text(t, x, y)); doc.setTextColor(0); doc.setFont('helvetica', 'normal'); y += 6.5; };
  cab();
  const corta = (t, w) => { t = String(t); while (doc.getTextWidth(t) > w && t.length > 3) t = t.slice(0, -2) + '…'; return t; };
  pecas.forEach((p, i) => { if (y > 280) { doc.addPage(); y = 18; cab(); } if (i % 2) { doc.setFillColor(245, 246, 244); doc.rect(10, y - 4.2, 190, 6, 'F'); } doc.setFontSize(8.5); const ns = numsDe(p); doc.setFont('helvetica', 'bold'); doc.text(corta(ns.join(', ') || '—', 26), 12, y); doc.setFont('helvetica', 'normal'); doc.text(corta(p.nome, 76), 40, y); doc.text(String(p.q), 118, y); doc.text(`${fmtN(p.c, 1)} × ${fmtN(p.l, 1)}`, 130, y); doc.text(corta(String(p.mat).replace('MDF ', ''), 30), 168, y); y += 6; });
  // ---- vista explodida numerada + o que é cada peça
  try {
    const grN = planoDoModulo(m), listaN = numerarPlano(grN), pcsN = [];
    grN.forEach(g => g.chapas.forEach(ch => ch.pecas.forEach(pp => pcsN.push({n:pp._n, c:pp.cF ?? pp.c, l:pp.lF ?? pp.l, esp:espDe(g.mat)}))));
    const optN = {w:1400, h:1100, explodir:0.5, portas:true, numerar:pcsN}, imgN = imagemModulo(m, optN);
    if (imgN) {
      doc.addPage(); let yy = 18; titulo('Vista explodida com as peças numeradas', yy);
      doc.addImage(imgN, 'JPEG', 12, 24, 186, 146);
      doc.setFontSize(8.5); doc.setTextColor(110); doc.text('Os números são os mesmos gravados nas peças pela CNC, da etiqueta e da legenda do plano de corte.', 12, 174); doc.setTextColor(0);
      yy = 182; titulo('O que é cada peça', yy); yy += 7;
      const vis = new Set(optN.marcados || []), colW = 93;
      let col = 0, y0 = yy;
      listaN.forEach((it, i) => {
        if (yy > 284) { if (col === 0) { col = 1; yy = y0; } else { doc.addPage(); yy = 18; y0 = 18; col = 0; } }
        const x = 12 + col * colW;
        doc.setFillColor(vis.has(it.n) ? 242 : 225, vis.has(it.n) ? 184 : 228, vis.has(it.n) ? 7 : 226); doc.circle(x + 3, yy - 1.3, 2.9, 'F');
        doc.setFont('helvetica', 'bold'); doc.setFontSize(7.5); doc.text(String(it.n).padStart(2, '0'), x + 3, yy - 0.2, {align:'center'});
        doc.setFontSize(8.8); doc.text(String(it.nome).slice(0, 34), x + 8, yy); doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(100);
        doc.text(`${fmtN(it.c, 1)} × ${fmtN(it.l, 1)} mm · ${String(it.mat).replace('MDF ', '')}`.slice(0, 52), x + 8, yy + 3.8); doc.setTextColor(0);
        yy += 9;
      });
      doc.setFontSize(7.5); doc.setTextColor(120); doc.text('Números em cinza: peças internas (ex.: caixas de gaveta) que não aparecem na imagem.', 12, Math.min(yy + 3, 289)); doc.setTextColor(0);
    }
  } catch (e) { console.error(e); }
  // ---- desenho técnico (vista de frente com vãos)
  const V = (() => { try { return vaosDoModulo(m); } catch (e) { return null; } })();
  if (V) {
    doc.addPage(); y = 18; titulo('Vista de frente e medidas internas', y);
    const ax = 18, ay = 30, aw = 174, ah = 200, k = Math.min(aw / V.W, ah / V.H), ox = ax + (aw - V.W * k) / 2, oy = ay;
    const X = x => ox + x * k, Yp = yv => oy + (V.H - yv) * k;
    doc.setDrawColor(60); doc.setLineWidth(0.25);
    if (V.chapas) { if (V.rodape > 0) { doc.setFillColor(232, 232, 228); doc.rect(X(0), Yp(V.rodape), V.W * k, V.rodape * k, 'FD'); } doc.setFillColor(242, 243, 241); V.chapas.forEach(c => doc.rect(X(c.x), Yp(c.y + c.h), c.w * k, c.h * k, 'FD')); }
    else (V.formas || []).forEach(fm => { if (fm.zig) { doc.setFillColor(242, 243, 241); fm.placas.forEach(pl => doc.rect(X(pl.x), Yp(pl.y + pl.h), pl.w * k, pl.h * k, 'FD')); return; } const pts = fm.pts; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; doc.line(X(a[0]), Yp(a[1]), X(b[0]), Yp(b[1])); } });
    (V.gav || []).forEach(gv => { doc.setFillColor(255, 255, 255); doc.rect(X(gv.x), Yp(gv.y + gv.h), gv.w * k, gv.h * k, 'FD'); });
    doc.setTextColor(208, 69, 59); doc.setDrawColor(208, 69, 59); doc.setLineWidth(0.2);
    V.vaos.forEach((v, i) => {
      const fsz = Math.max(5.5, Math.min(9, Math.min(v.w, v.h) * k * 0.22));
      doc.setFontSize(fsz);
      const cx = X(v.x + v.w / 2), cy = Yp(v.y + v.h / 2);
      doc.text(`${fmtN(Math.round(v.w * 10) / 10, 1)} × ${fmtN(Math.round(v.h * 10) / 10, 1)}`, cx, cy + fsz * 0.15, {align:'center'});
      doc.setTextColor(183, 121, 31); doc.setFontSize(Math.max(5, fsz * 0.8)); doc.text(`V${i + 1}`, X(v.x) + 1.5, Yp(v.y + v.h) + 3.5); doc.setTextColor(208, 69, 59);
    });
    doc.setTextColor(46, 139, 62); doc.setDrawColor(46, 139, 62); doc.setFontSize(9); doc.line(ox - 6, Yp(0), ox - 6, Yp(V.H)); doc.text(fmtN(Math.round(V.H)), ox - 8, Yp(V.H / 2), {angle:90, align:'center'});
    doc.setTextColor(139, 63, 228); doc.setDrawColor(139, 63, 228); doc.line(X(0), Yp(0) + 6, X(V.W), Yp(0) + 6); doc.text(fmtN(Math.round(V.W)), X(V.W / 2), Yp(0) + 10.5, {align:'center'});
    doc.setTextColor(0); doc.setDrawColor(0);
    doc.setFontSize(9); doc.setTextColor(110); doc.text(`Medidas internas livres em mm (largura × altura). Profundidade útil: ${fmtN(Math.round(V.prof))} mm.`, 18, Math.min(Yp(0) + 18, 285)); doc.setTextColor(0);
  }
  // ---- passo a passo
  doc.addPage(); y = 18; titulo('Passo a passo', y); y += 10;
  passosMontagem(m).forEach(([t, d], i) => {
    const ln = doc.splitTextToSize(d, 160), alt = 8 + ln.length * 4.8;
    if (y + alt > 282) { doc.addPage(); y = 18; }
    doc.setFillColor(242, 184, 7); doc.circle(19, y - 1.5, 4.2, 'F'); doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.text(String(i + 1), 19, y, {align:'center'});
    doc.text(t, 27, y); doc.setFont('helvetica', 'normal'); doc.setFontSize(9.8); doc.text(ln, 27, y + 5.5);
    doc.setDrawColor(200); doc.rect(190, y - 4, 4, 4); doc.setDrawColor(0);
    y += alt + 3;
  });
  if (y > 260) { doc.addPage(); y = 18; }
  doc.setFillColor(255, 244, 214); doc.roundedRect(12, y, 186, 18, 2, 2, 'F'); doc.setFontSize(9); doc.text(doc.splitTextToSize('Dica: monte primeiro sem apertar tudo, confira o esquadro pelas diagonais e só então aperte os parafusos. Móveis altos devem ser presos na parede para não tombar.', 178), 16, y + 6);
  if (docExt) return doc;
  rodape();
  return new Uint8Array(doc.output('arraybuffer'));
}
/* versão resumida de um módulo (1 página) para o manual completo */
function paginaModuloResumo(m, doc, rot) {
  doc.addPage('a4', 'portrait');
  const PW = 210; let y;
  doc.setFillColor(30, 39, 45); doc.rect(0, 0, PW, 18, 'F');
  doc.setTextColor(242, 184, 7); doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.text(rot, 12, 11.5);
  doc.setTextColor(255); doc.setFontSize(11); doc.text(String(m.nome).slice(0, 55), 12 + doc.getTextWidth(rot) + 4, 11.5);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.text(`${resumoCampos(m.tipo, m)} mm · MDF ${m.esp} mm ${m.cor || ''}`.slice(0, 70), PW - 12, 11.5, {align:'right'}); doc.setTextColor(0);
  let listaN = [];
  try {
    const grN = planoDoModulo(m), pcsN = []; listaN = numerarPlano(grN);
    grN.forEach(g => g.chapas.forEach(ch => ch.pecas.forEach(pp => pcsN.push({n:pp._n, c:pp.cF ?? pp.c, l:pp.lF ?? pp.l, esp:espDe(g.mat)}))));
    const imgN = imagemModulo(m, {w:1300, h:1000, explodir:0.5, portas:true, numerar:pcsN}), img = imagemModulo(m, {w:900, h:900});
    if (imgN) doc.addImage(imgN, 'JPEG', 10, 22, 122, 93.8);
    if (img) doc.addImage(img, 'JPEG', 136, 26, 62, 62);
    doc.setFontSize(7.5); doc.setTextColor(110); if (img) doc.text('Montado', 167, 92, {align:'center'}); doc.setTextColor(0);
  } catch (e) { console.error(e); }
  y = 124;
  doc.setFillColor(242, 184, 7); doc.rect(12, y - 4.5, 2.5, 6, 'F'); doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.text('Peças', 17, y); doc.setFont('helvetica', 'normal'); y += 5;
  // agrupa peças iguais numa linha só: "01, 02  Lateral  705 × 550"
  const grupos = []; listaN.forEach(it => { const k = `${it.nome}|${it.c}|${it.l}|${it.mat}`; const g = grupos.find(x => x.k === k); g ? g.ns.push(it.n) : grupos.push({k, ns:[it.n], nome:it.nome, c:it.c, l:it.l, mat:it.mat}); });
  const colW = 93, yIni = y; let col = 0;
  doc.setFontSize(7.6);
  grupos.forEach(g => {
    if (y > 214) { if (col === 0) { col = 1; y = yIni; } else return; }
    const x = 12 + col * colW, ns = g.ns.map(n => String(n).padStart(2, '0')); let nTxt = ns.join(', '); if (doc.getTextWidth(nTxt) > 17) nTxt = `${ns[0]}–${ns[ns.length - 1]}`;
    doc.setFont('helvetica', 'bold'); doc.text(nTxt, x, y); doc.setFont('helvetica', 'normal');
    let nm = `${g.nome}${g.ns.length > 1 ? ` (${g.ns.length})` : ''}`; while (doc.getTextWidth(nm) > 44 && nm.length > 4) nm = nm.slice(0, -2) + '…';
    doc.text(nm, x + 19, y); doc.text(`${fmtN(g.c, 1)} × ${fmtN(g.l, 1)}`, x + 65, y); y += 4.1;
  });
  if (grupos.length && y > 214 && col === 1) { doc.setTextColor(150); doc.text('… lista completa no manual do módulo.', 12 + colW, 218); doc.setTextColor(0); }
  y = Math.max(y, col ? 222 : y) + 4; if (col === 1) y = 224;
  doc.setFillColor(242, 184, 7); doc.rect(12, y - 4.5, 2.5, 6, 'F'); doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.text('Montagem', 17, y); doc.setFont('helvetica', 'normal'); y += 5.5;
  const passos = passosMontagem(m).slice(1, -1);
  doc.setFontSize(8.3);
  passos.forEach(([t, d], i) => {
    const frase = String(d).split(/(?<=\.)\s/)[0];
    const ln = doc.splitTextToSize(`${i + 1}. ${t}: ${frase}`, 184);
    if (y + ln.length * 3.9 > 286) return;
    doc.text(ln, 14, y); y += ln.length * 3.9 + 1.2;
  });
}
/* conjunto: todos os módulos do ambiente na posição do Ambiente 3D, com etiqueta M1, M2… */
function imagemConjunto(mods, opt = {}) {
  if (typeof THREE === 'undefined' || !mods.length) return null;
  const W = opt.w || 1400, H = opt.h || 900;
  imagemModulo(mods[0], {w:10, h:10});
  if (!RMAN) return null;
  try {
    RMAN.r.setSize(W, H, false); RMAN.cam.aspect = W / H;
    const raiz = new THREE.Group(); raiz.scale.setScalar(0.001); let xLivre = 0;
    const semPos = mods.some(m => m.cx == null);
    mods.forEach(m => {
      let mg = null; try { mg = moduloMesh(m, db.cfg); } catch (e) {} if (!mg) return;
      mg.updateMatrixWorld(true);
      const bx = new THREE.Box3().setFromObject(mg), c = bx.getCenter(new THREE.Vector3()), sz = bx.getSize(new THREE.Vector3());
      const outer = new THREE.Group(); mg.position.set(-c.x, 0, -c.z); outer.add(mg);
      if (semPos) { outer.position.set(xLivre + sz.x / 2, m.pos === 'parede' ? (m.elev || 0) : 0, 0); xLivre += sz.x + 150; }
      else { outer.position.set(m.cx, m.pos === 'parede' ? (m.elev || 0) : 0, m.cz); outer.rotation.y = -((m.rot || 0) * Math.PI / 180); }
      outer.userData.h = sz.y; raiz.add(outer);
    });
    RMAN.sc.add(raiz); raiz.updateMatrixWorld(true);
    const bx = new THREE.Box3().setFromObject(raiz), ctr = bx.getCenter(new THREE.Vector3()), sz = bx.getSize(new THREE.Vector3());
    const cam = RMAN.cam, dir = new THREE.Vector3(-0.45, 0.35, 1).normalize(), dist = Math.max(sz.x / cam.aspect, sz.y) / 2 / Math.tan(cam.fov * Math.PI / 360) * 1.25 + sz.z / 2;
    cam.position.copy(ctr).addScaledVector(dir, dist); cam.lookAt(ctr); cam.near = dist / 50; cam.far = dist * 5; cam.updateProjectionMatrix();
    RMAN.r.render(RMAN.sc, cam);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g2 = cv.getContext('2d'); g2.drawImage(RMAN.r.domElement, 0, 0, W, H);
    const R = Math.round(W / 50);
    raiz.children.forEach((o, i) => { const b = new THREE.Box3().setFromObject(o), c = b.getCenter(new THREE.Vector3()).project(cam); if (c.z > 1) return; const x = (c.x + 1) / 2 * W, y = (1 - c.y) / 2 * H;
      g2.fillStyle = '#1E272D'; g2.beginPath(); g2.arc(x, y, R, 0, 7); g2.fill(); g2.fillStyle = '#F2B807'; g2.font = `bold ${Math.round(R * 0.95)}px Arial`; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(`M${i + 1}`, x, y + 1); });
    RMAN.sc.remove(raiz); limparGrupo(raiz);
    return cv.toDataURL('image/jpeg', 0.9);
  } catch (e) { console.error(e); return null; }
}
function pdfManualProjeto() {
  if (!window.jspdf || !CE.libera('Os PDFs')) return null;
  const p = projAtual(), {jsPDF} = window.jspdf, doc = new jsPDF({unit:'mm', format:'a4'}), PW = 210;
  const ambs = p.ambientes.filter(a => a.modulos.length);
  if (!ambs.length) return null;
  const todos = ambs.flatMap(a => a.modulos.map(m => ({m, a})));
  // capa do conjunto
  doc.setFillColor(30, 39, 45); doc.rect(0, 0, PW, 40, 'F');
  doc.setTextColor(242, 184, 7); doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.text('CORTE EXATO', 12, 13);
  doc.setTextColor(255); doc.setFontSize(22); doc.text('Manual de montagem do projeto', 12, 25);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(11); doc.text(`${p.nome}${p.cliente ? ' · ' + p.cliente : ''}`.slice(0, 80), 12, 33); doc.setTextColor(0);
  let y = 48, k = 0;
  ambs.forEach((a, ia) => {
    if (ia > 0) { doc.addPage(); y = 18; }
    doc.setFillColor(242, 184, 7); doc.rect(12, y - 5.5, 3, 7.5, 'F'); doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.text(`Conjunto completo: ${a.nome}`, 18, y); doc.setFont('helvetica', 'normal');
    const img = imagemConjunto(a.modulos, {w:1400, h:900});
    if (img) { doc.addImage(img, 'JPEG', 12, y + 4, 186, 119.6); y += 128; } else y += 8;
    doc.setFontSize(8.5); doc.setTextColor(110); doc.text('Cada etiqueta M1, M2… indica o módulo. Monte módulo a módulo pelas páginas seguintes e depois una os módulos no local.', 12, y); doc.setTextColor(0); y += 8;
    doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.text('Módulos', 12, y); doc.setFont('helvetica', 'normal'); y += 6;
    a.modulos.forEach((m, i) => { if (y > 280) { doc.addPage(); y = 18; } k++; doc.setFillColor(30, 39, 45); doc.circle(15, y - 1.3, 3, 'F'); doc.setTextColor(242, 184, 7); doc.setFont('helvetica', 'bold'); doc.setFontSize(7.5); doc.text(`M${i + 1}`, 15, y - 0.2, {align:'center'}); doc.setTextColor(0); doc.setFontSize(10); doc.text(String(m.nome).slice(0, 60), 21, y); doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(100); doc.text(`${resumoCampos(m.tipo, m)} mm${(m.qtd || 1) > 1 ? ` · ${m.qtd} un.` : ''}`, 21, y + 4); doc.setTextColor(0); y += 10; });
  });
  if (y > 250) { doc.addPage(); y = 18; }
  y += 4; doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.text('Ordem sugerida de montagem do conjunto', 12, y); doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); y += 6;
  ['Monte cada módulo separado, seguindo o manual dele (páginas seguintes).', 'Leve os módulos ao local: primeiro os de chão (balcões, torres, armários), começando pelo canto ou pela parede maior.', 'Nivele e una os módulos vizinhos entre si com parafusos pelas laterais, antes de prender na parede.', 'Depois instale os módulos de parede (aéreos, nichos, painéis), começando pelo canto e conferindo o nível.', 'Por último regule portas e gavetas de todos os módulos para as folgas ficarem iguais.'].forEach((t, i) => { const ln = doc.splitTextToSize(`${i + 1}. ${t}`, 184); doc.text(ln, 14, y); y += 4.8 * ln.length + 1; });
  // módulo a módulo
  ambs.forEach(a => a.modulos.forEach((m, i) => { pdfManualMontagem(m, doc, `M${i + 1} · Manual do módulo`); }));
  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) { doc.setPage(i); doc.setFontSize(7.5); doc.setTextColor(130); doc.text(`Corte Exato · Manual de montagem · ${String(p.nome).slice(0, 50)} · página ${i} de ${n}`, 12, 292); doc.setTextColor(0); }
  void todos;
  return new Uint8Array(doc.output('arraybuffer'));
}
function pdfResumoModulo(m) {
  if (!window.jspdf || !CE.libera('Os PDFs')) return null;
  let r; try { r = gerarModulo(m, db.cfg); } catch (e) { return null; }
  const pecas = r.pecas || [], f = r.ferr || {}, area = pecas.reduce((a, p) => a + p.c * p.l * p.q, 0) / 1e6, nPc = pecas.reduce((a, p) => a + p.q, 0);
  const fitaM = pecas.reduce((a, p) => a + (p.fita ? p.q * ((p.fita.c || 0) * p.c + (p.fita.l || 0) * p.l) / 1000 : 0), 0);
  const {jsPDF} = window.jspdf, doc = new jsPDF({unit:'mm', format:'a4'}), PW = 210;
  const proj = projAtual(), cli = proj && proj.cliente ? proj.cliente : '';
  // cabeçalho
  doc.setFillColor(242, 184, 7); doc.rect(0, 0, PW, 12, 'F');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.text('CORTE EXATO · RESUMO DAS PEÇAS', 12, 8);
  doc.setFontSize(17); doc.text(String(m.nome).slice(0, 60), 12, 24);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor(90);
  doc.text(`${proj ? proj.nome : ''}${cli ? ' · Cliente: ' + cli : ''} · ${new Date().toLocaleDateString('pt-BR')}`.replace(/^ · /, ''), 12, 30);
  doc.text(`${resumoCampos(m.tipo, m)} mm · ${detalhesMod ? detalhesMod(m) : ''}`.slice(0, 120), 12, 35); doc.setTextColor(0);
  // imagem 3D
  let yTopo = 40;
  try { const img = typeof thumbModulo === 'function' && !SEM_3D.includes(kindDe(m.tipo)) ? thumbModulo({tipo:m.tipo, extra:{...m, id:'pdf'}, base:true}) : null; if (img) { doc.addImage(img, 'JPEG', PW - 12 - 62, 16, 62, 42); yTopo = 62; } } catch (e) {}
  // indicadores
  const ferr = [[f.dob, 'dobradiça', 'dobradiças'], [f.dob90, 'dobradiça 90°', 'dobradiças 90°'], [f.corr, 'par de corrediças', 'pares de corrediças'], [f.pux, 'puxador', 'puxadores'], [f.pit, 'pitão', 'pitões'], [f.pist, 'pistão', 'pistões'], [f.cab, 'cabideiro', 'cabideiros'], [f.kitCorrer, 'kit de correr', 'kits de correr']].filter(x => x[0]).map(x => plural(x[0], x[1], x[2]));
  const kp = [['Peças', String(nPc)], ['Área de MDF', `${fmtN(area, 2)} m2`], ['Fita de borda', `${fmtN(fitaM, 1)} m`]];
  kp.forEach(([t, v], i) => { const x = 12 + i * 41; doc.setFillColor(243, 244, 242); doc.roundedRect(x, yTopo - 20, 38, 16, 2, 2, 'F'); doc.setFontSize(8); doc.setTextColor(110); doc.text(t, x + 3, yTopo - 14.5); doc.setTextColor(0); doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.text(v, x + 3, yTopo - 8); doc.setFont('helvetica', 'normal'); });
  let y = yTopo + 2;
  doc.setFontSize(9.5); doc.setFont('helvetica', 'bold'); doc.text('Ferragens:', 12, y); doc.setFont('helvetica', 'normal');
  doc.text(doc.splitTextToSize(ferr.join(', ') || 'nenhuma', PW - 44), 32, y); y += 5 * Math.max(1, doc.splitTextToSize(ferr.join(', ') || 'nenhuma', PW - 44).length) + 2;
  (r.avisos || []).slice(0, 6).forEach(a => { const ln = doc.splitTextToSize('• ' + a, PW - 24); doc.setTextColor(150, 70, 20); doc.text(ln, 12, y); doc.setTextColor(0); y += 4.5 * ln.length; });
  y += 3;
  // tabela de peças
  const col = [[12, 'Nº'], [20, 'Peça'], [92, 'Qtd'], [104, 'Comp. × Larg. (mm)'], [142, 'Material'], [180, 'Fita']];
  const cab = () => { doc.setFillColor(30, 39, 45); doc.rect(10, y - 4.5, PW - 20, 7, 'F'); doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); col.forEach(([x, t]) => doc.text(t, x, y)); doc.setTextColor(0); doc.setFont('helvetica', 'normal'); y += 6.5; };
  cab();
  const corta = (t, w) => { t = String(t); while (doc.getTextWidth(t) > w && t.length > 3) t = t.slice(0, -2) + '…'; return t; };
  pecas.forEach((p, i) => {
    if (y > 284) { doc.addPage(); y = 18; cab(); }
    if (i % 2) { doc.setFillColor(245, 246, 244); doc.rect(10, y - 4.2, PW - 20, 6, 'F'); }
    doc.setFontSize(8.5);
    doc.text(String(i + 1).padStart(2, '0'), 12, y); doc.text(corta(p.nome, 70), 20, y); doc.text(String(p.q), 92, y);
    doc.text(`${fmtN(p.c, 1)} × ${fmtN(p.l, 1)}`, 104, y); doc.text(corta(String(p.mat).replace('MDF ', ''), 36), 142, y); doc.text(fitaTexto(p.fita), 180, y);
    y += 6;
  });
  // totais por material
  const porMat = {}; pecas.forEach(p => { porMat[p.mat] = (porMat[p.mat] || 0) + p.c * p.l * p.q / 1e6; });
  if (y > 262) { doc.addPage(); y = 18; }
  y += 4; doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.text('Área por material', 12, y); doc.setFont('helvetica', 'normal'); y += 5.5;
  Object.entries(porMat).forEach(([mt, ar]) => { doc.setFontSize(9); doc.text(`• ${mt}: ${fmtN(ar, 2)} m2 (${fmtN(ar / (db.cfg.chapaC * db.cfg.chapaL / 1e6), 2)} chapa)`, 14, y); y += 5; });
  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) { doc.setPage(i); doc.setFontSize(7.5); doc.setTextColor(130); doc.text(`Corte Exato · ${String(m.nome).slice(0, 50)} · página ${i} de ${n}`, 12, 292); doc.setTextColor(0); }
  return new Uint8Array(doc.output('arraybuffer'));
}

/* ---------- medidas internas dos vãos (segunda tela do quadro Estrutura) ---------- */
function vaosDoModulo(m) {
  const k = kindDe(m.tipo), t = +m.esp || 15;
  if (k === 'caixa') {
    const cfg = cfgModulo(m, db.cfg), tl = cfg._lateralDupla ? 2 * t : t, RD = cfg._rodape, hReg = RD ? 0 : alturaReguas(m, cfg), hRod = RD ? RD.h : 0;
    const y0 = hReg + hRod, A = m.A - hRod, temBase = m.aberto !== 'base', temTopo = m.aberto !== 'topo', yb = temBase ? t : 0;
    const LD = layoutDiv(arvoreDiv(m), tl, y0 + yb, m.L - 2 * tl, A - yb - (temTopo ? t : 0), t, 'r');
    const bB = cfg._posBase === 'baixo' && temBase, tC = cfg._posTopo === 'cima' && temTopo, yl0 = y0 + (bB ? t : 0), hl = A - (bB ? t : 0) - (tC ? t : 0);
    const chapas = [{x:0, y:yl0, w:tl, h:hl}, {x:m.L - tl, y:yl0, w:tl, h:hl}];
    if (temBase) chapas.push(bB ? {x:0, y:y0, w:m.L, h:t} : {x:tl, y:y0, w:m.L - 2 * tl, h:t});
    if (temTopo) chapas.push(tC ? {x:0, y:y0 + A - t, w:m.L, h:t} : {x:tl, y:y0 + A - t, w:m.L - 2 * tl, h:t});
    LD.vert.forEach(d => chapas.push({x:d.x, y:d.y, w:d.w, h:d.h})); LD.horiz.forEach(d => chapas.push({x:d.x, y:d.y, w:d.w, h:d.h}));
    const arv = arvoreDiv(m), gav = [];
    LD.vaos.forEach(v => { const it = (noDiv(arv, v.cam) || {}).int; if (it && it.k === 'gaveteiro') { const n = Math.max(1, it.n || 1), de = cfg.descEmbutida, dvv = cfg.descVaos, hf = (v.h - 2 * de - dvv * (n - 1)) / n; for (let i = 0; i < n; i++) gav.push({x:v.x + de, y:v.y + de + i * (hf + dvv), w:v.w - 2 * de, h:hf}); } });
    return {W:m.L, H:m.A + hReg, prof:m.P - (cfg._descFundo || 0), vaos:LD.vaos.map(v => ({x:v.x, y:v.y, w:v.w, h:v.h, cam:v.cam})), contorno:{x:0, y:hReg, w:m.L, h:m.A}, chapas, gav, rodape:hReg + hRod, interna:m.L - 2 * tl, Pt:m.P};
  }
  if (k === 'nichoDec') {
    const fs = nichoFormas(m), bb = nichoBBox(m), vaos = [], prof = m.P - (m.fundo ? 6 : 0);
    fs.forEach(f => {
      if (f.zig) { const ys = f.placas.filter(pl => pl.h >= pl.w); for (let i = 0; i < ys.length; i += 2) { const a = ys[i], b = ys[i + 1]; if (b) vaos.push({x:a.x + a.w, y:a.y, w:b.x - (a.x + a.w), h:a.h}); } return; }
      if (f.ret) {
        const bB = (m.posBaseM || 'baixo') === 'baixo', tC = (m.posTopoM || 'cima') === 'cima';
        const ix = f.x + t, iy = f.y + t, iw = f.w - 2 * t, ih = f.h - 2 * t, divs = f.divs || [];
        const dv = divs.find(d => d.h > d.w), sh = divs.find(d => d.w >= d.h);
        if (!dv) { vaos.push({x:ix, y:iy, w:iw, h:ih}); return; }
        vaos.push({x:ix, y:iy, w:dv.x - t, h:ih});
        const rx = f.x + dv.x + dv.w, rw = f.x + f.w - t - rx;
        if (sh) { vaos.push({x:rx, y:iy, w:rw, h:sh.y - t}); vaos.push({x:rx, y:f.y + sh.y + sh.h, w:rw, h:f.y + f.h - t - (f.y + sh.y + sh.h)}); }
        else vaos.push({x:rx, y:iy, w:rw, h:ih});
        void bB; void tC; return;
      }
      const inn = offsetPoligono(f.pts, t), xs = inn.map(p => p[0]), ys2 = inn.map(p => p[1]);
      vaos.push({x:Math.min(...xs), y:Math.min(...ys2), w:Math.max(...xs) - Math.min(...xs), h:Math.max(...ys2) - Math.min(...ys2), poly:inn});
    });
    return {W:bb.w, H:bb.h, prof, vaos, formas:fs};
  }
  return null;
}

function travaVao(m, cam) {
  if (!cam || cam === 'r') return null;
  const raiz = arvoreDiv(m), pc = cam.split('.').slice(0, -1).join('.'), pai = noDiv(raiz, pc), i = +cam.split('.').pop();
  if (!pai || !pai.o) return null;
  return {eixo:pai.o, trav:!!(pai.s && pai.s[i] > 0), pc, i};
}
function alternarTravaVao(m, cam) {
  const V = vaosDoModulo(m), v = V && V.vaos.find(x => x.cam === cam); if (!v) return;
  if (!m.div) { m.div = JSON.parse(JSON.stringify(arvoreDiv(m))); m.vaos = 1; m.prat = 0; }
  const pc = cam.split('.').slice(0, -1).join('.'), pai = noDiv(m.div, pc), i = +cam.split('.').pop(); if (!pai || !pai.o) return;
  const n = pai.n.length; pai.s = (pai.s || []).slice(0, n); while (pai.s.length < n) pai.s.push(null);
  if (pai.s[i] > 0) { pai.s[i] = null; toast('Vão destravado'); }
  else {
    pai.s[i] = Math.round((pai.o === 'v' ? v.w : v.h) * 10) / 10;
    if (pai.s.every(x => x > 0)) { const j = pai.s.findIndex((x, k) => k !== i && x > 0); pai.s[j >= 0 ? j : n - 1] = null; toast('Vão fixado. Outro vão foi destravado para a conta fechar.'); }
    else toast(`${pai.o === 'v' ? 'Largura' : 'Altura'} do vão fixada em ${fmtN(pai.s[i], 1)} mm`);
  }
  if (!pai.s.some(x => x > 0)) delete pai.s;
}
function edPainelVaos(m) {
  let V = null; try { V = vaosDoModulo(m); } catch (e) { V = null; }
  const med = edUI.vaoMed || 'la';
  const ops = [['la', 'L × A'], ['l', 'Largura'], ['a', 'Altura'], ['p', 'Profundidade'], ['tudo', 'Tudo']];
  if (!V || !V.vaos.length) return `<div class="edt-vaos"><div class="vaos-cab"><b>Medidas internas</b></div><p class="muted small" style="padding:12px">Este módulo não tem vãos internos para medir. Use o desenho ao lado.</p></div>`;
  const W = V.W, H = V.H, fs = Math.max(W, H) * 0.024 + 4, pad = fs * 5, Y = y => H - y;
  const nome = i => `V${i + 1}`, f1 = v => fmtN(Math.round(v * 10) / 10, 1), f0 = v => fmtN(Math.round(v));
  const verL = med === 'l' || med === 'la' || med === 'tudo', verA = med === 'a' || med === 'la' || med === 'tudo', verP = med === 'p' || med === 'tudo';
  // cota com setas: horizontal (texto no meio da linha) ou vertical (texto girado)
  const cotaH = (x1, x2, y, txt, cls) => { const yy = Y(y); return `<g class="vz-c ${cls}"><line x1="${x1}" y1="${yy}" x2="${x2}" y2="${yy}" marker-start="url(#vzA-${cls})" marker-end="url(#vzA-${cls})"/><line x1="${x1}" y1="${yy - fs * 0.45}" x2="${x1}" y2="${yy + fs * 0.45}"/><line x1="${x2}" y1="${yy - fs * 0.45}" x2="${x2}" y2="${yy + fs * 0.45}"/><text x="${(x1 + x2) / 2}" y="${yy}" dy="${fs * 0.33}" style="font-size:${fs}px">${txt}</text></g>`; };
  const cotaV = (x, y1, y2, txt, cls) => { const a1 = Y(y1), a2 = Y(y2), cy = (a1 + a2) / 2; return `<g class="vz-c ${cls}"><line x1="${x}" y1="${a1}" x2="${x}" y2="${a2}" marker-start="url(#vzA-${cls})" marker-end="url(#vzA-${cls})"/><line x1="${x - fs * 0.45}" y1="${a1}" x2="${x + fs * 0.45}" y2="${a1}"/><line x1="${x - fs * 0.45}" y1="${a2}" x2="${x + fs * 0.45}" y2="${a2}"/><text x="${x}" y="${cy}" dy="${fs * 0.33}" transform="rotate(90 ${x} ${cy})" style="font-size:${fs}px">${txt}</text></g>`; };
  let g = '';
  const marc = ['ver', 'azu', 'vrd', 'rox'].map(c => `<marker id="vzA-${c}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="${(fs * 0.55).toFixed(1)}" markerHeight="${(fs * 0.55).toFixed(1)}" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0 1L10 5L0 9z" class="vz-m-${c}"/></marker>`).join('');
  // desenho técnico do móvel
  if (V.chapas) { if (V.rodape > 0) g += `<rect x="${0}" y="${Y(V.rodape)}" width="${W}" height="${V.rodape}" class="vz-rod"/>`; V.chapas.forEach(c => { g += `<rect x="${c.x}" y="${Y(c.y + c.h)}" width="${c.w}" height="${c.h}" class="vz-ch"/>`; }); }
  else (V.formas || []).forEach(f => { if (f.zig) { f.placas.forEach(pl => { g += `<rect x="${pl.x}" y="${Y(pl.y + pl.h)}" width="${pl.w}" height="${pl.h}" class="vz-ch"/>`; }); return; } g += `<polygon points="${f.pts.map(p => `${p[0]},${Y(p[1])}`).join(' ')}" class="vz-ch"/>`; if (f.ret) g += `<rect x="${f.x + (+m.esp || 15)}" y="${Y(f.y + f.h - (+m.esp || 15))}" width="${f.w - 2 * (+m.esp || 15)}" height="${f.h - 2 * (+m.esp || 15)}" class="vz-in"/>`; });
  // vãos (área clicável) e frentes de gaveta
  V.vaos.forEach((v, i) => { const sel = edUI.vaoSel === i; g += v.poly ? `<polygon points="${v.poly.map(p => `${p[0]},${Y(p[1])}`).join(' ')}" class="vz-v${sel ? ' sel' : ''}" data-vsel="${i}"/>` : `<rect x="${v.x}" y="${Y(v.y + v.h)}" width="${Math.max(1, v.w)}" height="${Math.max(1, v.h)}" class="vz-v${sel ? ' sel' : ''}" data-vsel="${i}"/>`; });
  (V.gav || []).forEach(gv => { g += `<rect x="${gv.x}" y="${Y(gv.y + gv.h)}" width="${gv.w}" height="${gv.h}" class="vz-gav"/><line x1="${gv.x + gv.w * 0.38}" x2="${gv.x + gv.w * 0.62}" y1="${Y(gv.y + gv.h - Math.min(60, gv.h * 0.35))}" y2="${Y(gv.y + gv.h - Math.min(60, gv.h * 0.35))}" class="vz-pux"/>`; });
  // cotas de cada vão: largura no alto (uma por coluna) e altura no lado direito
  const of = fs * 1.5;
  V.vaos.forEach((v, i) => {
    const temAcima = V.vaos.some(o => o !== v && Math.abs(o.x - v.x) < 1 && Math.abs(o.w - v.w) < 1 && o.y > v.y);
    if (verL && !temAcima && v.w > fs * 3) g += cotaH(v.x + 2, v.x + v.w - 2, v.y + v.h - of, f1(v.w), 'ver');
    const gvs = (V.gav || []).filter(gv => gv.x >= v.x - 1 && gv.x + gv.w <= v.x + v.w + 1 && gv.y >= v.y - 1 && gv.y + gv.h <= v.y + v.h + 1);
    if (verA && v.h > fs * 3 && !gvs.length) g += cotaV(v.x + v.w - of, v.y + 2, v.y + v.h - 2, f1(v.h), 'ver');
    if (gvs.length) { gvs.forEach(gv => { if (verA) g += cotaV(gv.x + gv.w * 0.12, gv.y + 1, gv.y + gv.h - 1, f1(gv.h), 'azu'); }); if (verL) g += cotaH(gvs[0].x + 1, gvs[0].x + gvs[0].w - 1, gvs[0].y + gvs[0].h * 0.18, f1(gvs[0].w), 'azu'); }
    if (verP) g += `<text x="${v.x + v.w / 2}" y="${Y(v.y + v.h / 2)}" class="vz-p" style="font-size:${fs * 0.95}px">P ${f1(V.prof)}</text>`;
    g += `<text x="${v.x + fs * 0.5}" y="${Y(v.y + v.h - (temAcima || !verL ? fs * 1.3 : of + fs * 1.5))}" class="vz-n" style="font-size:${fs * 0.9}px">${nome(i)}</text>`;
  });
  // cotas gerais
  g += cotaV(-fs * 2.2, 0, H, f0(H), 'vrd');
  g += cotaH(0, W, -fs * 2.4, f0(W), 'rox');
  if (V.interna && Math.abs(V.interna - W) > 1) g += cotaH(W - V.interna - (W - V.interna) / 2, W - (W - V.interna) / 2, -fs * 4.2, f0(V.interna), 'ver');
  if (V.rodape > 0) g += cotaV(W + fs * 1.6, 0, V.rodape, f0(V.rodape), 'vrd');
  if (V.Pt) g += `<text x="${fs * 0.4}" y="${Y(0) + fs * 1.2}" class="vz-pt" style="font-size:${fs}px">P: ${f0(V.Pt)}</text>`;
  const padB = fs * 6.5;
  return `<div class="edt-vaos"><div class="vaos-cab"><b>Medidas internas dos vãos</b><span class="seg vaos-seg" role="group" aria-label="Medida mostrada">${ops.map(([k, r]) => `<button data-vmed="${k}" aria-pressed="${med === k}">${r}</button>`).join('')}</span></div>
    <div class="vaos-tela"><svg viewBox="${-pad} ${-pad} ${W + 2 * pad} ${H + pad + padB}" class="vz-svg" role="img" aria-label="Medidas internas dos vãos"><defs>${marc}</defs>${g}</svg></div>
    <div class="vaos-tab"><table><thead><tr><th>Vão</th><th>Largura</th><th>Altura</th><th>Prof. útil</th>${kindDe(m.tipo) === 'caixa' ? '<th>Fixar</th>' : ''}</tr></thead><tbody>${V.vaos.map((v, i) => { const tv = kindDe(m.tipo) === 'caixa' ? travaVao(m, v.cam) : null; return `<tr class="${edUI.vaoSel === i ? 'sel' : ''}" data-vsel="${i}"><td><b>${nome(i)}</b></td><td>${f1(v.w)}${tv && tv.eixo === 'v' && tv.trav ? ' 🔒' : ''}</td><td>${f1(v.h)}${tv && tv.eixo === 'h' && tv.trav ? ' 🔒' : ''}</td><td>${f1(V.prof)}</td>${kindDe(m.tipo) === 'caixa' ? `<td>${tv ? `<button class="vaos-cad" data-vtrava="${v.cam}" aria-pressed="${tv.trav}" title="${tv.trav ? 'Destravar' : `Fixar a ${tv.eixo === 'v' ? 'largura' : 'altura'} deste vão`}">${tv.trav ? '🔒' : '🔓'} ${tv.eixo === 'v' ? 'L' : 'A'}</button>` : '—'}</td>` : ''}</tr>`; }).join('')}</tbody></table><p class="muted small">Medidas livres em mm, já descontando a espessura das chapas${kindDe(m.tipo) === 'caixa' ? ' e o fundo' : ''}. Toque num vão para destacar.</p></div></div>`;
}
function edPlano(m) {
  const cfg = db.cfg; let gr = [];
  try { gr = planoDoModulo(m); } catch (e) { console.error(e); return '<div class="edt-card edt-estreito"><div class="aviso">Não consegui montar o plano de corte deste módulo.</div></div>'; }
  edUI._plano = gr; numerarPlano(gr);
  const nCh = gr.reduce((s2, g) => s2 + g.chapas.length, 0), nPc = gr.reduce((s2, g) => s2 + g.itens.length, 0);
  const uso = nCh ? gr.reduce((s2, g) => s2 + g.chapas.reduce((a, ch) => a + ch.uso, 0), 0) / nCh : 0;
  const erros = gr.flatMap(g => g.erros || []);
  return `<div class="edt-card edt-estreito edt-plano">
    <h3>${esc(m.nome)}${(m.qtd || 1) > 1 ? ` × ${m.qtd}` : ''}</h3>
    <div class="edt-kpis"><div><span>Chapas</span><b>${nCh}</b></div><div><span>Peças</span><b>${nPc}</b></div><div><span>Aproveitamento médio</span><b>${fmtN(uso * 100)}%</b></div><div><span>Chapa</span><b>${cfg.chapaC} × ${cfg.chapaL} mm</b></div></div>
    <div class="linha"><span>Otimizar o corte para</span>${seg('otimizacao', [['cnc', 'CNC (nesting)'], ['cnc18', 'CNC só no 18 mm'], ['guilhotina', 'Seccionadora']], {otimizacao:cfg.otimizacao || 'guilhotina'}, 'data-otim')}</div>
    <div class="edt-res-acoes"><button class="btn" id="edDxf">Baixar DXF + legenda (ZIP)</button><button class="btn sec" id="edManProj">Manual de montagem completo (PDF)</button><button class="btn sec" id="edEtq">Etiquetas (PDF)</button><button class="btn sec" id="edEtqAv">Etiqueta avulsa</button><button class="btn sec" id="edPdfPl">Plano de corte (PDF)</button><button class="btn sec" id="edCsvPl">Lista de corte (CSV)</button></div>
    <p class="muted small">Fresa/serra de ${cfg.kerf} mm. Cada DXF traz a chapa e as peças em camadas separadas (contorno, furos, rasgos e usinagens), com um número no centro de cada peça. No mesmo ZIP vêm o PDF da legenda (o que é cada número) e o plano de corte em PDF, com o desenho de cada chapa para imprimir. Ajuste chapa, fresa e refilo em Preferências.</p>
    ${erros.map(e => `<div class="aviso">Peça “${esc(e.nome)}” ${e.c} × ${e.l} mm não cabe na chapa.</div>`).join('')}
    ${gr.map(g => `<div class="grupo-corte"><h3>${esc(g.mat)}</h3><div class="muted small">${plural(g.chapas.length, 'chapa')}, ${g.modo === 'cnc' ? 'corte CNC' : 'seccionadora'}${g.girar ? '' : ', sem girar peças (veio)'}</div>
      ${g.chapas.map((ch, i) => `<div class="chapa"><header><b>Chapa ${i + 1} de ${g.chapas.length}</b><span>${plural(ch.pecas.length, 'peça')}, ${fmtN(ch.uso * 100)}% usado</span></header>${svgChapa(ch, g, cfg)}</div>`).join('')}</div>`).join('') || '<p class="muted">Este módulo não gera peças de MDF.</p>'}
    <p class="muted small">Este é o plano só deste módulo. Na aba Corte do projeto, o app junta todos os módulos nas mesmas chapas e aproveita melhor.</p>
  </div>`;
}
/* vista 3D girável dentro do editor */
const ED3 = {R:null, cam:{theta:-0.65, phi:1.05, r:0, auto:true}};
function montarEd3D(tela, m) {
  if (typeof THREE === 'undefined' || !tela) { tela.insertAdjacentHTML('beforeend', '<p class="muted">O 3D não carregou.</p>'); return; }
  if (!ED3.R) {
    try {
      const r = new THREE.WebGLRenderer({antialias:true, preserveDrawingBuffer:true}); r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); r.outputEncoding = THREE.sRGBEncoding;
      const sc = new THREE.Scene(); sc.background = new THREE.Color('#ffffff');
      sc.add(new THREE.HemisphereLight(0xffffff, 0x8a8478, 0.7)); const d1 = new THREE.DirectionalLight(0xffffff, 0.7); d1.position.set(-3, 5, 4); sc.add(d1); const d2 = new THREE.DirectionalLight(0xffffff, 0.25); d2.position.set(4, 2, 3); sc.add(d2);
      const piso = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({color:0x000000, transparent:true, opacity:0.07})); piso.rotation.x = -Math.PI / 2; sc.add(piso);
      ED3.R = {r, sc, cam:new THREE.PerspectiveCamera(32, 1.5, 0.01, 100), piso, grupo:null, alvo:new THREE.Vector3(), raio:1};
      const el = r.domElement; el.className = 'edt-canvas'; let ult = null, pts = new Map(), d0 = 0, r0 = 0;
      el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); ult = [e.clientX, e.clientY]; if (pts.size === 2) { const [a, b] = [...pts.values()]; d0 = Math.hypot(a[0] - b[0], a[1] - b[1]); r0 = ED3.cam.r; } });
      el.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
        if (pts.size === 2) { const [a, b] = [...pts.values()]; ED3.cam.auto = false; ED3.cam.r = clamp(r0 * d0 / (Math.hypot(a[0] - b[0], a[1] - b[1]) || 1), ED3.R.raio * 0.8, ED3.R.raio * 8); }
        else if (ult) { ED3.cam.theta -= (e.clientX - ult[0]) * 0.01; ED3.cam.phi = clamp(ED3.cam.phi - (e.clientY - ult[1]) * 0.008, 0.15, 1.5); ult = [e.clientX, e.clientY]; }
        desenharEd3D(); });
      const solta = e => { pts.delete(e.pointerId); if (!pts.size) ult = null; };
      el.addEventListener('pointerup', solta); el.addEventListener('pointercancel', solta);
      el.addEventListener('wheel', e => { e.preventDefault(); ED3.cam.auto = false; ED3.cam.r = clamp(ED3.cam.r * Math.exp(e.deltaY * 0.0012), ED3.R.raio * 0.8, ED3.R.raio * 8); desenharEd3D(); }, {passive:false});
      el.addEventListener('dblclick', () => { ED3.cam = {theta:-0.65, phi:1.05, r:0, auto:true}; desenharEd3D(); });
    } catch (e) { ED3.R = null; tela.insertAdjacentHTML('beforeend', '<p class="muted">O 3D não está disponível neste aparelho.</p>'); return; }
  }
  const R = ED3.R;
  tela.prepend(R.r.domElement);
  if (R.grupo) { R.sc.remove(R.grupo); limparGrupo(R.grupo); }
  const mp = mostrarPortas; mostrarPortas = edUI.frentes !== false;
  let g = null; try { g = moduloMesh(m, db.cfg); } catch (e) { console.error(e); }
  mostrarPortas = mp;
  if (!g) { tela.insertAdjacentHTML('beforeend', '<p class="muted">Este item não tem vista 3D.</p>'); return; }
  const raiz = new THREE.Group(); raiz.scale.setScalar(0.001); raiz.add(g); R.sc.add(raiz); R.grupo = raiz; raiz.updateMatrixWorld(true);
  const bx = new THREE.Box3().setFromObject(raiz), c = bx.getCenter(new THREE.Vector3()), sz = bx.getSize(new THREE.Vector3());
  raiz.position.set(-c.x, -bx.min.y, -c.z); raiz.updateMatrixWorld(true);
  R.alvo.set(0, sz.y / 2, 0); R.raio = Math.max(sz.length() / 2, 0.05);
  R.piso.scale.setScalar(Math.max(sz.x, sz.z) * 0.75); R.piso.position.y = 0.001;
  if (!ED3.cam.r || ED3.cam.auto) enquadrarEd3D();
  // cotas 3D: largura (L), altura (A) e profundidade (P) com linhas e etiquetas
  if (R.cotas) { R.sc.remove(R.cotas); R.cotas.traverse(n => { n.geometry?.dispose(); n.material?.dispose(); }); R.cotas = null; }
  R.rot = [];
  if (edUI.cotas3d !== false) {
    const b2 = new THREE.Box3().setFromObject(raiz), mn = b2.min, mxv = b2.max, sz2 = b2.getSize(new THREE.Vector3()), off = Math.max(sz2.x, sz2.y, sz2.z) * 0.08, tk = off * 0.35;
    const grp = new THREE.Group(), linha = (pts, cor) => { const ln = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({color:cor, depthTest:false, transparent:true})); ln.renderOrder = 10; grp.add(ln); };
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const cL = 0x7B3FE4, cA = 0x2E8B3E, cP = 0xA0791E, zf = mxv.z + off, xr = mxv.x + off, y0 = mn.y;
    linha([V(mn.x, y0, zf), V(mxv.x, y0, zf), V(mn.x, y0, zf - tk), V(mn.x, y0, zf + tk), V(mxv.x, y0, zf - tk), V(mxv.x, y0, zf + tk), V(mn.x, y0, mxv.z), V(mn.x, y0, zf), V(mxv.x, y0, mxv.z), V(mxv.x, y0, zf)], cL);
    linha([V(xr, mn.y, mxv.z), V(xr, mxv.y, mxv.z), V(xr - tk, mn.y, mxv.z), V(xr + tk, mn.y, mxv.z), V(xr - tk, mxv.y, mxv.z), V(xr + tk, mxv.y, mxv.z), V(mxv.x, mxv.y, mxv.z), V(xr, mxv.y, mxv.z)], cA);
    linha([V(xr, y0, mn.z), V(xr, y0, mxv.z), V(xr - tk, y0, mn.z), V(xr + tk, y0, mn.z), V(mxv.x, y0, mn.z), V(xr, y0, mn.z)], cP);
    R.sc.add(grp); R.cotas = grp;
    const mm = v => Math.round(v * 1000);
    R.rot = [{p:V((mn.x + mxv.x) / 2, y0, zf), t:mm(sz2.x), c:'L'}, {p:V(xr, (mn.y + mxv.y) / 2, mxv.z), t:mm(sz2.y), c:'A'}, {p:V(xr, y0, (mn.z + mxv.z) / 2), t:['caixa', 'cantoL', 'torre'].includes(kindDe(m.tipo)) && +m.P ? +m.P : mm(sz2.z), c:'P'}];
  }
  if (!tela.querySelector('.ed3-rot')) tela.insertAdjacentHTML('beforeend', '<div class="ed3-rot"></div>');
  if (!ED3.ro) ED3.ro = new ResizeObserver(() => desenharEd3D()); ED3.ro.disconnect(); ED3.ro.observe(tela);
  desenharEd3D();
}
function enquadrarEd3D() {
  const R = ED3.R; if (!R) return;
  const v = R.cam.fov * Math.PI / 180, asp = Math.max(R.cam.aspect || 1.5, 0.3), hf = 2 * Math.atan(Math.tan(v / 2) * asp), f = Math.min(v, hf);
  ED3.cam.r = R.raio / Math.sin(f / 2) * 1.18; // cabe nos dois sentidos (altura e largura da tela), com folga para as cotas
}
function desenharEd3D() {
  const R = ED3.R; if (!R) return; const el = R.r.domElement, tela = el.parentElement; if (!tela) return;
  const w = tela.clientWidth, h = tela.clientHeight; if (!w || !h) return;
  R.r.setSize(w, h, false); R.cam.aspect = w / h; if (ED3.cam.auto) enquadrarEd3D();
  const o = ED3.cam, t = R.alvo; R.cam.position.set(t.x + o.r * Math.sin(o.phi) * Math.sin(o.theta), t.y + o.r * Math.cos(o.phi), t.z + o.r * Math.sin(o.phi) * Math.cos(o.theta));
  R.cam.near = o.r / 100; R.cam.far = o.r * 10; R.cam.lookAt(t); R.cam.updateProjectionMatrix(); R.r.render(R.sc, R.cam);
  const box = tela.querySelector('.ed3-rot');
  if (box) box.innerHTML = (R.rot || []).map(d => { const v = d.p.clone().project(R.cam); if (v.z > 1) return ''; return `<span class="ed3-c ed3-${d.c}" style="left:${((v.x + 1) / 2 * w).toFixed(0)}px;top:${((1 - v.y) / 2 * h).toFixed(0)}px"><i>${d.c}</i>${fmtN(d.t)}</span>`; }).join('');
}

/* ---------- Claude dentro de cada módulo ---------- */
const EDCL = {msgs:[], alvo:null, ocupado:false, ctl:null, desfazer:[]};
const camposEdCl = () => [...new Set([...CAMPOS_CLAUDE, 'prefuro', 'topo', 'aberto'])];
function contextoModuloCl(m) {
  const T = TIPOS[m.tipo] || {}, k = kindDe(m.tipo), campos = {};
  camposEdCl().forEach(c => { if (m[c] !== undefined && m[c] !== null && m[c] !== '') campos[c] = m[c]; });
  let pecas = []; try { pecas = gerarModulo(m, db.cfg).pecas.map(p => `${p.nome}: ${p.q}× ${p.c} × ${p.l} mm (${p.mat})`); } catch (e) {}
  const formas = k === 'nichoDec' ? nichoFormas(m).map(f => f.ret ? `${Math.round(f.w)}×${Math.round(f.h)}` : 'forma especial') : null;
  return `Você é o assistente de marcenaria do app Corte Exato, falando com um marceneiro brasileiro. Ele está montando UM módulo agora, no editor. Responda em português do Brasil, curto e prático.
Para mudar o módulo, use a ferramenta alterar_modulo_atual (só os campos listados). Não invente campos. Medidas em mm.
Módulo atual: ${m.nome} (tipo ${m.tipo}: ${T.nome || ''}; categoria ${k}${T.estilo ? ', estilo ' + T.estilo : ''}).
Campos atuais: ${JSON.stringify(campos)}
${formas ? `Nichos do conjunto (cada um, L×A): ${formas.join(', ')}.\n` : ''}Peças que o app gera hoje: ${pecas.slice(0, 40).join('; ') || 'nenhuma'}.
Significado dos campos: L largura, A altura, P profundidade, L2 segunda medida (lado B ou quadrados do kit), esp espessura da chapa (15/18/25), espFrente espessura das portas, prat prateleiras, portas, gav gavetas, gavInt gavetas internas, vaos vãos com divisória em pé, pos 'chao'|'parede', elev altura do chão (parede), qtd quantidade, fundo true/false, cor e corFrente (uma destas: ${Object.keys(CORES).join(', ')}), frente 'sobreposta'|'embutida', tamp 'nenhum'|'esq'|'dir'|'ambos', topo 'inteiro'|'travessas'|'reguaEmPe', posBaseM 'entre'|'baixo' (base por dentro ou por baixo da lateral), posTopoM 'entre'|'cima', prefuro true/false (prefuração dos parafusos dos nichos), nEscada 2–8 (nichos em escada), desloc mm (desencontro dos nichos / sobra da prateleira no Zig), vaosZig 2–6, medTotal true/false (medidas do conjunto ou de cada nicho).
Ao terminar uma mudança, diga em uma ou duas frases o que mudou e um cuidado de marcenaria se houver (ex.: prateleira longa em 15 mm enverga, peso, fixação).`;
}
function aplicarCamposModulo(m, campos) {
  const feitos = [], nums = ['L', 'A', 'P', 'L2', 'esp', 'espFrente', 'prat', 'portas', 'gav', 'gavInt', 'elev', 'qtd', 'ripa', 'nFrisos', 'ripaLarga', 'altInf', 'altForno', 'altMicro', 'nichoSup', 'portaCanto', 'vaos', 'vaosZig', 'desloc', 'nEscada'];
  const bools = ['fundo', 'prefuro', 'medTotal'];
  Object.entries(campos || {}).forEach(([k, v]) => {
    if (!camposEdCl().includes(k)) return;
    if (nums.includes(k)) { const n = parseFloat(String(v).replace(',', '.')); if (!isFinite(n)) return; const lim = LIM_ST[k] || ({L:[30, 2750], A:[10, 2750], P:[10, 1200], L2:[20, 2750], esp:[6, 36], espFrente:[6, 36], elev:[0, 2600], desloc:[0, 1500]})[k] || [0, 9999]; v = clamp(Math.round(n), lim[0], lim[1]); if (k === 'esp' && ![15, 18, 25].includes(v)) v = v < 17 ? 15 : v < 22 ? 18 : 25; }
    else if (bools.includes(k)) v = v === true || v === 'true' || v === 'sim' || v === 1;
    else if (k === 'cor' || k === 'corFrente') { const alvo = semAc(v); const c = Object.keys(CORES).find(x => semAc(x) === alvo) || Object.keys(CORES).find(x => semAc(x).includes(alvo) || alvo.includes(semAc(x))); if (!c) return; v = c; }
    else v = String(v).slice(0, 60);
    if (String(m[k]) !== String(v)) { m[k] = v; feitos.push(k); }
  });
  if ((feitos.includes('vaos') || feitos.includes('prat')) && m.div) delete m.div;
  return feitos;
}
function abrirClaudeModulo() {
  const m = editTmp; if (!m) return;
  if (EDCL.alvo !== m) { EDCL.alvo = m; EDCL.msgs = []; EDCL.desfazer = []; }
  let pn = document.querySelector('.edcl');
  if (!pn) { pn = document.createElement('aside'); pn.className = 'edcl'; pn.setAttribute('aria-label', 'Claude neste módulo'); document.body.appendChild(pn); }
  pn.hidden = false; desenharClaudeModulo();
  setTimeout(() => pn.querySelector('#edclTx')?.focus(), 50);
}
function desenharClaudeModulo(stream) {
  const pn = document.querySelector('.edcl'); if (!pn || pn.hidden) return;
  const m = editTmp, ligado = temClaude();
  const dicaFoto = '<button class="edcl-sug edcl-sug-foto" id="edclFotos3">📷 <b>Montar o móvel igual a uma foto</b><br><small>Mande 3 fotos: dimensões, divisões e aparência</small></button>';
  const sug = kindDe(m.tipo) === 'nichoDec' ? ['Confira se as medidas estão boas para uso', 'Deixe com chapa 18 mm e com fundo', 'Quanto peso cada nicho aguenta?', 'Sugira uma versão para vender no Mercado Livre'] : ['Confira se as medidas estão boas para uso', 'Coloque 2 prateleiras e portas embutidas', 'Esse módulo precisa de reforço?', 'Explique as peças que vão ser cortadas'];
  pn.innerHTML = `<header class="edcl-cab"><span class="edcl-ic">✦</span><div><b>Claude</b><small>${esc(m.nome)}</small></div><button class="ad-x" id="edclX" aria-label="Fechar">×</button></header>
    <div class="edcl-msgs" id="edclMsgs">${!ligado ? `<div class="edcl-vazio"><p>Conecte o Claude para conversar sobre este módulo: ele ajusta medidas, prateleiras, portas, espessura e cor, e responde dúvidas de construção.</p><button class="btn" id="edclCon">Conectar o Claude</button></div>`
      : EDCL.msgs.length ? EDCL.msgs.map(x => x.role === 'acao' ? `<div class="edcl-acao">✓ ${esc(x.content)}</div>` : `<div class="edcl-m ${x.role}">${esc(x.content).replace(/\n/g, '<br>')}</div>`).join('') + (stream != null ? `<div class="edcl-m assistant" id="edclStream">${esc(stream || 'Pensando…')}</div>` : '')
      : `<div class="edcl-vazio"><p>Peça qualquer ajuste neste módulo, do seu jeito. Por exemplo:</p>${sug.map(t => `<button class="edcl-sug" data-sug="${esc(t)}">${esc(t)}</button>`).join('')}${dicaFoto}</div>`}</div>
    ${ligado ? `<div class="edcl-pe">${EDCL.desfazer.length ? `<button class="edcl-desf" id="edclDesf">↶ Desfazer a última mudança do Claude</button>` : ''}
      ${EDCL.foto ? (() => { const F = EDCL.foto, S = F.slots, ok = (S.dim || ['L', 'A', 'P'].every(k => +F[k] > 0)) && S.div && S.ap;
        const slot = (k, n, tit, dica) => `<div class="g3f-slot ${S[k] ? 'tem' : ''}"><button class="g3f-bt" data-slot="${k}" aria-label="${tit}">${S[k] ? `<img src="${S[k].url}" alt="">` : `<span class="g3f-n">${n}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>`}</button><b>${n}. ${tit}</b><small>${dica}</small>${S[k] ? `<button class="g3f-tira" data-tira="${k}">trocar</button>` : ''}</div>`;
        return `<div class="g3f"><b class="g3f-tit">Montar o móvel igual à foto</b>
          <div class="g3f-slots">${slot('dim', 1, 'Dimensões', 'Ficha de medidas, etiqueta ou foto com a trena')}${slot('div', 2, 'Divisões', 'Móvel aberto, mostrando prateleiras, gavetas e cabideiros')}${slot('ap', 3, 'Aparência', 'Móvel fechado, com portas, puxadores e cores')}</div>
          <div class="edcl-dims"><span class="g3f-ou">Ou digite as medidas (mm):</span>${[['L', 'Largura'], ['A', 'Altura'], ['P', 'Profund.']].map(([k, r]) => `<label><span>${r}</span><input inputmode="numeric" data-fd="${k}" value="${F[k] || ''}" placeholder="mm"></label>`).join('')}</div>
          <div class="edcl-foto-a"><button class="btn" id="edclFotoOk" ${EDCL.ocupado || !ok ? 'disabled' : ''}>✦ Montar o móvel pelas fotos</button><button class="edcl-desf" id="edclFotoX">Cancelar</button></div>
          ${ok ? '' : `<p class="g3f-falta">Falta: ${[!(S.dim || ['L', 'A', 'P'].every(k => +F[k] > 0)) ? 'foto das dimensões (ou as 3 medidas)' : '', !S.div ? 'foto das divisões' : '', !S.ap ? 'foto da aparência' : ''].filter(Boolean).join(', ')}.</p>`}</div>`; })() : ''}
      <div class="edcl-in"><button class="edcl-cam" id="edclCam" title="Montar o móvel por 3 fotos" aria-label="Montar o móvel por 3 fotos" ${EDCL.ocupado ? 'disabled' : ''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg></button><textarea id="edclTx" rows="2" placeholder="Ex.: deixe com 90 cm de largura e 3 prateleiras" ${EDCL.ocupado ? 'disabled' : ''}></textarea><button class="btn" id="edclEnv" ${EDCL.ocupado ? 'disabled' : ''}>${EDCL.ocupado ? '…' : 'Enviar'}</button></div></div>` : ''}`;
  const q = x => pn.querySelector(x);
  q('#edclX').addEventListener('click', () => { pn.hidden = true; });
  q('#edclCam')?.addEventListener('click', () => { if (!EDCL.foto) EDCL.foto = {slots:{dim:null, div:null, ap:null}, L:'', A:'', P:''}; if (!EDCL.msgs.some(x => x.pediuFotos)) EDCL.msgs.push({role:'assistant', pediuFotos:true, content:'Para fazer o móvel igual ao da foto, me mande 3 fotos:\n1. Dimensões: a ficha de medidas do anúncio, a etiqueta ou uma foto com a trena (ou digite as medidas).\n2. Divisões: o móvel aberto, mostrando prateleiras, gavetas, cabideiros e divisórias.\n3. Aparência: o móvel fechado, com portas, puxadores e cores.'}); desenharClaudeModulo(); });
  pn.querySelectorAll('[data-slot]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.slot, inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.onchange = async () => { const f = inp.files && inp.files[0]; if (!f) return; try { const blob = await reduzirFoto(f); EDCL.foto.slots[k] = {blob, url:URL.createObjectURL(blob)}; desenharClaudeModulo(); } catch (e) { toast('Não consegui abrir essa imagem.'); } }; inp.click(); }));
  pn.querySelectorAll('[data-tira]').forEach(b => b.addEventListener('click', () => { EDCL.foto.slots[b.dataset.tira] = null; desenharClaudeModulo(); }));
  q('#edclFotos3')?.addEventListener('click', () => q('#edclCam')?.click());
  q('#edclFotoX')?.addEventListener('click', () => { EDCL.foto = null; desenharClaudeModulo(); });
  pn.querySelectorAll('[data-fd]').forEach(i => { i.addEventListener('input', () => { EDCL.foto[i.dataset.fd] = i.value.replace(/\D/g, ''); }); i.addEventListener('change', () => desenharClaudeModulo()); });
  q('#edclFotoOk')?.addEventListener('click', () => configurarPelaFoto(q('#edclTx')?.value || ''));
  q('#edclCon')?.addEventListener('click', () => { pn.hidden = true; abrirPainelCl(); });
  pn.querySelectorAll('[data-sug]').forEach(b => b.addEventListener('click', () => enviarClaudeModulo(b.dataset.sug)));
  q('#edclEnv')?.addEventListener('click', () => enviarClaudeModulo(q('#edclTx').value));
  q('#edclTx')?.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); enviarClaudeModulo(e.target.value); } });
  q('#edclDesf')?.addEventListener('click', () => { const ant = EDCL.desfazer.pop(); if (!ant) return; const velho = JSON.parse(ant); if (velho.tipo !== editTmp.tipo) { editTmp = velho; EDCL.alvo = velho; } else { Object.keys(editTmp).forEach(k => { if (k !== 'id') delete editTmp[k]; }); Object.assign(editTmp, velho); } EDCL.msgs.push({role:'acao', content:'Mudança desfeita'}); renderEditor(); desenharClaudeModulo(); });
  const ms = q('#edclMsgs'); if (ms) ms.scrollTop = 1e9;
}

async function reduzirFoto(f) {
  const url = await new Promise((ok, err) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.onerror = err; fr.readAsDataURL(f); });
  const im = await new Promise((ok, err) => { const i = new Image(); i.onload = () => ok(i); i.onerror = err; i.src = url; });
  const k = Math.min(1, 1280 / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k);
  cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
  return await new Promise(ok => cv.toBlob(ok, 'image/jpeg', 0.86));
}
function extrasDiv(n, out) {
  const pt = n.porta;
  if (pt && typeof pt === 'object' && ['giro', 'bascula', 'correr'].includes(pt.cat)) {
    const est = POR_ESTILOS.some(e => e[0] === pt.est) ? pt.est : 'mdf', nmax = pt.cat === 'correr' ? 4 : pt.cat === 'bascula' ? 2 : 4;
    out.porta = {cat:pt.cat, est, var:['externo', 'cava', 'toque'].includes(pt.var) ? pt.var : 'externo', n:clamp(Math.round(+pt.n || (pt.cat === 'correr' ? 2 : 1)), 1, nmax), ...(pt.cat === 'correr' ? {cr:['simples', 'sobreposta', 'suspensa'].includes(pt.cr) ? pt.cr : 'simples'} : {}), ...(pt.lado === 'dir' ? {lado:'dir'} : {})};
  }
  const it = n.int;
  if (it && typeof it === 'object' && INT_CATS.some(c => c[0] === it.k && c[0] !== 'nenhum')) out.int = ['gaveteiro', 'gavInt', 'sapateira'].includes(it.k) ? {k:it.k, n:clamp(Math.round(+it.n || 3), 1, 6)} : {k:it.k};
  return out;
}
function validarDiv(n, prof = 0) {
  if (!n || typeof n !== 'object' || prof > 5) return {};
  if (n.o !== 'v' && n.o !== 'h') return extrasDiv(n, {});
  const filhos = Array.isArray(n.n) ? n.n.slice(0, 8).map(c => validarDiv(c, prof + 1)) : [];
  if (filhos.length < 2) return {};
  const out = {o:n.o, n:filhos};
  extrasDiv(n, out);
  if (Array.isArray(n.s)) { const s2 = n.s.slice(0, filhos.length).map(v => +v > 0 ? Math.round(+v) : null); if (s2.some(Boolean)) out.s = s2; }
  if (n.o === 'h') out.tp = n.tp === 'prat' ? 'prat' : 'fixa'; else if (n.rec) out.rec = true;
  return out;
}
async function configurarPelaFoto(extra) {
  const F = EDCL.foto; if (!F || EDCL.ocupado || !temClaude()) return;
  const ordem = [['dim', 'DIMENSÕES (medidas do móvel)'], ['div', 'DIVISÕES (móvel aberto: organização interna)'], ['ap', 'APARÊNCIA (móvel fechado: portas, puxadores, cores)']].filter(([k]) => F.slots && F.slots[k]);
  F.blobs = ordem.map(([k]) => F.slots[k].blob); F.rotulos = ordem.map(([, r], i) => `Imagem ${i + 1} = ${r}`);
  // medidas escritas no texto (ex.: 154 x 191 x 42 cm; largura 154cm…)
  const lerMed = (txt) => { const t2 = String(txt || '').toLowerCase().replace(/,/g, '.'), un = /\bm\b|metro/.test(t2) && !/cm|mm/.test(t2) ? 1000 : /cm/.test(t2) ? 10 : 1, r0 = {};
    const tri = t2.match(/(\d+(?:\.\d+)?)\s*[x×*]\s*(\d+(?:\.\d+)?)\s*[x×*]\s*(\d+(?:\.\d+)?)/); if (tri) { r0.L = tri[1]; r0.A = tri[2]; r0.P = tri[3]; }
    [['L', /larg\w*\s*:?\s*(\d+(?:\.\d+)?)/], ['A', /alt\w*\s*:?\s*(\d+(?:\.\d+)?)/], ['P', /prof\w*\s*:?\s*(\d+(?:\.\d+)?)/]].forEach(([k, re]) => { const mm2 = t2.match(re); if (mm2) r0[k] = mm2[1]; });
    Object.keys(r0).forEach(k => { const v = Math.round(parseFloat(r0[k]) * un); r0[k] = v >= 30 ? String(v) : ''; }); return r0; };
  const doTxt = lerMed(extra); ['L', 'A', 'P'].forEach(k => { if (!(+F[k] > 0) && doTxt[k]) F[k] = doTxt[k]; });
  // campos digitados como cm (ex.: 154) viram mm
  ['L', 'A', 'P'].forEach(k => { const v = +F[k]; if (v > 0 && v < 300 && !(k === 'P' && v >= 100)) F[k] = String(v * 10); });
  const m0 = editTmp, med = ['L', 'A', 'P'].filter(k => +F[k] > 0).map(k => `${({L:'largura', A:'altura', P:'profundidade'})[k]} ${F[k]} mm`).join(', ');
  EDCL.msgs.push({role:'user', content:`📷 ${ordem.length} fotos (${ordem.map(([k]) => ({dim:'dimensões', div:'divisões', ap:'aparência'})[k]).join(', ')})${med ? ` · ${med}` : ''}${extra ? ` · ${extra}` : ''}`});
  EDCL.ocupado = true; desenharClaudeModulo('Olhando a foto…');
  const pedido = `Você é marceneiro e projetista do app Corte Exato. As imagens mostram o móvel que o cliente quer, nesta ordem: ${(F.rotulos || []).join('; ') || 'foto do móvel'}.
Use a imagem de DIMENSÕES só para tirar largura, altura e profundidade (converta cm para mm). Use a de DIVISÕES para montar "div": colunas, prateleiras, gavetas, cabideiros e nichos abertos, com as larguras e alturas proporcionais ao que se vê. Use a de APARÊNCIA para portas (quais colunas têm porta e quantas folhas), puxadores e cores da caixa (cor) e das frentes (corFrente). Escolha no catálogo o tipo que mais se parece e configure tudo para reproduzir o móvel em MDF.
${med ? `Medidas que o marceneiro quer (obrigatório usar): ${med}.` : 'Sem medidas informadas: estime medidas usuais pelo uso e pelas proporções da foto.'}${extra ? `\nPedido do marceneiro: ${extra}` : ''}
Módulo aberto agora: ${m0.tipo} (${(TIPOS[m0.tipo] || {}).nome}). Pode trocar de tipo se outro combinar melhor.

Catálogo (tipo | nome | categoria | medidas padrão | descrição):
${catalogoClaude()}
Cores possíveis: ${Object.keys(CORES).join(', ')}.

Campos: L, A, P (mm), L2, esp (15|18|25), espFrente, prat, portas, gav, gavInt, vaos, pos ('chao'|'parede'), elev, qtd, fundo (true/false), cor, corFrente, frente ('sobreposta'|'embutida'), posBaseM ('entre'|'baixo'), posTopoM ('entre'|'cima'), nEscada, desloc, vaosZig, medTotal (true/false), prefuro.
Pode haver várias imagens: fotos do móvel fechado e aberto, e às vezes uma ficha com as medidas (leia e use; converta cm para mm, ex.: 154 cm = 1540 mm). Medidas do móvel inteiro: L largura, A altura, P profundidade.
Para armários, roupeiros, estantes e nichos de caixa (tipos de caixa como roupeiro, nicho, aereo, balcao) DESENHE a organização interna exata em "div": árvore onde {} é um vão, {"o":"v","n":[...],"s":[mm|null,...]} divide em pé (colunas da esquerda para a direita; s = largura de cada coluna, null = automático) e {"o":"h","n":[...],"tp":"fixa"|"prat","s":[...]} divide deitado (de cima para baixo; fixa = divisória rente, prat = prateleira recuada; s = altura de cada parte).
Qualquer nó (vão ou grupo/coluna) pode ter "porta":{"cat":"giro"|"bascula"|"correr","n":1-4,"est":"mdf"|"aluminio"|"provencal"|"provencalUsinado"|"ripaUsinada"|"ripaLarga"|"veneziana"|"palha","var":"externo"|"cava"|"toque"} — a porta cobre o vão ou a coluna inteira. Um vão (folha {}) pode ter "int":{"k":"gaveteiro","n":1-6} (gavetas com frente no vão), {"k":"cabideiro"}, {"k":"gavInt","n":1-6}, {"k":"sapateira","n":1-6}, {"k":"micro"} ou {"k":"forno"}.
Quando usar div: deixe vaos=1, prat=0, portas=0, gav=0 e gavInt=0 no módulo (as portas e gavetas vão nos vãos).
Exemplo de roupeiro com porta dupla nas laterais, cabideiro e 2 prateleiras em cada lado, e no meio nicho aberto com prateleira e 4 gavetas embaixo:
{"o":"v","s":[480,null,480],"n":[{"o":"h","tp":"prat","s":[1000,null,null],"n":[{"int":{"k":"cabideiro"}},{},{}],"porta":{"cat":"giro","n":2,"est":"mdf"}},{"o":"h","tp":"fixa","s":[620,180,null],"n":[{},{},{"int":{"k":"gaveteiro","n":4}}]},{"o":"h","tp":"prat","s":[1000,null,null],"n":[{"int":{"k":"cabideiro"}},{},{}],"porta":{"cat":"giro","n":2,"est":"mdf"}}]}
Use cor (caixa) e corFrente (portas/frentes) diferentes quando a foto mostrar duas cores (ex.: caixa amadeirada e portas off-white).
Para nichos decorativos use os tipos nicho* (nichoZig, nichoEscada, nichoKit3, nichoCasinha…).

Responda SOMENTE com JSON: {"tipo":"<chave do catálogo>","nome":"nome curto do móvel","campos":{...},"div":null ou árvore,"resumo":"o que você entendeu da foto em 1 a 2 frases","dicas":["até 3 cuidados de construção ou medidas a conferir"]}`;
  let r = null;
  try {
    if (CL.sample) {
      const lim = CL.sample.limits ? await CL.sample.limits().catch(() => ({})) : {};
      if (lim.images === false) throw Object.assign(new Error(''), {text:'Esta conexão do Claude ainda não lê fotos. Descreva o móvel por texto que eu monto.'});
      r = await CL.sample.json(pedido, {images:(F.blobs || []).slice(0, 4), modelTier:'complex'});
    } else {
      const b64s = await Promise.all((F.blobs || []).slice(0, 4).map(bl => new Promise(ok => { const fr = new FileReader(); fr.onload = () => ok(String(fr.result).split(',')[1]); fr.readAsDataURL(bl); })));
      const resp = await fetch('https://api.anthropic.com/v1/messages', {method:'POST', headers:{'content-type':'application/json', 'x-api-key':chaveApi(), 'anthropic-version':'2023-06-01', 'anthropic-dangerous-direct-browser-access':'true'},
        body:JSON.stringify({model:modeloApi(), max_tokens:3000, messages:[{role:'user', content:[...b64s.flatMap((b64, i) => [{type:'text', text:(F.rotulos || [])[i] || `Imagem ${i + 1}`}, {type:'image', source:{type:'base64', media_type:'image/jpeg', data:b64}}]), {type:'text', text:pedido}]}]})});
      if (!resp.ok) throw Object.assign(new Error(''), {text:`Erro da API (${resp.status}).`});
      const dj = await resp.json(); r = JSON.parse((dj.content || []).filter(b => b.type === 'text').map(b => b.text).join('').replace(/```json|```/g, '').trim());
    }
    if (!r || !TIPOS[r.tipo] || TIPOS[r.tipo].cat === 'legado') throw Object.assign(new Error(''), {text:'Não reconheci um tipo do catálogo nessa foto. Tente outra foto ou descreva o móvel.'});
    const antes = JSON.stringify(editTmp);
    let m = editTmp;
    if (r.tipo !== m.tipo) { const id = m.id; m = mod(r.tipo, {cor:m.cor, corFrente:m.corFrente}); if (id) m.id = id; }
    const campos = {...(r.campos || {})}; ['L', 'A', 'P'].forEach(k => { if (+F[k] > 0) campos[k] = +F[k]; });
    if (r.nome) campos.nome = String(r.nome).slice(0, 60);
    const feitos = aplicarCamposModulo(m, campos);
    if (r.div && kindDe(m.tipo) === 'caixa') { const d = validarDiv(r.div); if (d.o) { m.div = d; m.vaos = 1; m.prat = 0; const temP = JSON.stringify(d).includes('"porta"'), temG = JSON.stringify(d).includes('"int"'); if (temP) { m.portas = 0; m.gavInt = 0; } if (temP || temG) m.gav = 0; feitos.push('divisões, portas e gavetas nos vãos'); } }
    ['L', 'A', 'P'].forEach(k => { if (+F[k] > 0 && +m[k] !== +F[k]) { m[k] = +F[k]; } });
    editTmp = m; EDCL.alvo = m; EDCL.desfazer.push(antes);
    EDCL.msgs.push({role:'acao', content:`Montou ${TIPOS[m.tipo].nome}${feitos.length ? ' · ' + feitos.join(', ') : ''}`});
    EDCL.msgs.push({role:'assistant', content:`${r.resumo || 'Pronto, configurei pelo que vi na foto.'}${(r.dicas || []).length ? '\n\nConfira: ' + r.dicas.slice(0, 3).join(' · ') : ''}\n\nSe quiser, peça ajustes aqui mesmo.`});
    EDCL.foto = null;
    renderEditor();
  } catch (e) { EDCL.msgs.push({role:'assistant', content:(e && e.text) || 'Não consegui ler a foto agora. Tente de novo ou descreva o móvel.'}); }
  EDCL.ocupado = false; desenharClaudeModulo();
}
async function enviarClaudeModulo(txt) {
  txt = String(txt || '').trim(); if (!txt || EDCL.ocupado || !temClaude()) return;
  const m = editTmp; EDCL.msgs.push({role:'user', content:txt}); EDCL.ocupado = true; EDCL.ctl = new AbortController(); desenharClaudeModulo('');
  const antes = JSON.stringify(m), acoes = [];
  const tools = [
    {name:'alterar_modulo_atual', description:'Muda campos do módulo que está aberto no editor (só os campos listados no contexto).',
      inputSchema:{type:'object', properties:{campos:{type:'object', description:'campo: valor'}}, required:['campos']},
      execute:({campos}) => { const f = aplicarCamposModulo(editTmp, campos); if (f.length) { acoes.push(`Alterou ${f.join(', ')}`); renderEditor(); } let pc = []; try { pc = gerarModulo(editTmp, db.cfg).pecas.map(p => `${p.nome}: ${p.q}× ${p.c}×${p.l}`); } catch (e) {} return {alterados:f, pecas:pc.slice(0, 30)}; }},
    {name:'ver_pecas_modulo', description:'Lista as peças que o app gera para o módulo atual, com medidas e material.',
      inputSchema:{type:'object', properties:{}}, execute:() => { try { return {pecas:gerarModulo(editTmp, db.cfg).pecas.map(p => ({nome:p.nome, qtd:p.q, comp:p.c, larg:p.l, material:p.mat}))}; } catch (e) { return {erro:String(e)}; } }},
  ];
  const hist = EDCL.msgs.filter(x => x.role === 'user' || x.role === 'assistant').slice(-10).map(x => ({role:x.role, content:x.content}));
  const input = [{role:'user', content:contextoModuloCl(m)}, {role:'assistant', content:'Certo, estou vendo o módulo. Pode pedir.'}, ...hist];
  try {
    const lim = CL.sample && CL.sample.limits ? await CL.sample.limits().catch(() => ({})) : {};
    const r = await chamarClaude(input, lim.tools !== false ? tools : undefined, ({text}) => { const st = document.querySelector('#edclStream'); if (st) { st.textContent = text; const ms = document.querySelector('#edclMsgs'); if (ms) ms.scrollTop = 1e9; } }, EDCL.ctl.signal);
    if (acoes.length) { EDCL.msgs.push({role:'acao', content:acoes.join(' · ')}); EDCL.desfazer.push(antes); }
    EDCL.msgs.push({role:'assistant', content:(r && r.text || '').trim() || (acoes.length ? 'Pronto.' : 'Não consegui responder agora.')});
  } catch (e) {
    if (acoes.length) { EDCL.msgs.push({role:'acao', content:acoes.join(' · ')}); EDCL.desfazer.push(antes); }
    EDCL.msgs.push({role:'assistant', content:(e && e.text) || (e && e.code === 'rate_limited' ? 'Muitos pedidos seguidos. Espere um pouco.' : 'O Claude não respondeu agora. Tente de novo.')});
  }
  EDCL.ocupado = false; EDCL.ctl = null; desenharClaudeModulo();
}
function fecharEditor() { const pcl = document.querySelector('.edcl'); if (pcl) pcl.hidden = true; const el = $('#edt'); if (el) el.hidden = true; document.body.style.overflow = ''; fecharSheet(); }
function renderEditor() {
  const m = editTmp, kind = kindDe(m.tipo), T = TIPOS[m.tipo];
  if (edUI.vista === '3d' && !CE.pago()) edUI.vista = '2d';
  if (!edUI.divPref) edUI.divPref = {v:{rec:false, dup:false}, h:{rec:false, dup:false}};
  if (edUI.alvo !== m) { ED3.cam = {theta:-0.65, phi:1.05, r:0}; }
  if (edUI.alvo !== m) Object.assign(edUI, {alvo:m, sel:null, passo:'estrutura', aba:'div', zoom:1, esp:false, frentes:true, tamp:m.tamp && m.tamp !== 'nenhum', doCatalogo:editModo === 'proj' && !editId});
  fecharSheet();
  let el = $('#edt');
  if (!el) { el = document.createElement('div'); el.id = 'edt'; el.className = 'edt'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Editar módulo'); document.body.appendChild(el); }
  const rolagem = el.querySelector('.edt-corpo')?.scrollTop || 0;
  el.hidden = false; document.body.style.overflow = 'hidden';
  const P = edPartes(m), cfgM = cfgModulo(m, db.cfg);
  const titulo = editModo === 'modelo' ? 'Modelo padrão' : editModo === 'extra' ? 'Modelo adicional' : ({estrutura:'Estrutura', resumo:'Resumo', aparencia:'Aparência', amb3d:'Ambiente 3D', corte:'Plano de Corte'})[edUI.passo];
  const rotSalvar = editModo === 'modelo' ? 'Salvar modelo padrão' : editModo === 'extra' ? 'Salvar modelo adicional' : (editId ? 'Salvar alterações' : 'Adicionar ao ambiente');
  const idx = editId ? ambAtual().modulos.findIndex(x => x.id === editId) + 1 : ambAtual().modulos.length + 1;
  const dimsHtml = P.dims.map(([k, rt]) => `<label class="edt-dim"><span class="edt-dim-r">${rt}:</span><span class="edt-dim-in"><span class="edt-bd" style="background:${COR_DIM[k] || COR_DIM.L}">${k === 'L2' ? 'B' : k}</span><span class="edt-dim-box"><span class="edt-dim-ic">${ICO_DIM[k] || ICO_DIM.L}</span><input data-e="${k}" inputmode="numeric" value="${m[k]}" aria-label="${rt}"><span class="muted">mm</span></span></span></label>`).join('');
  const temP = P.dims.some(d => d[0] === 'P') && ['caixa', 'cantoL', 'torre'].includes(kind);
  const abas = [['div', 'Divisões', 'Divisória, prateleira…', P.div], ['int', 'Internos', 'Gaveta, aramado…', P.int], ['por', 'Portas', T.correr ? 'Correr…' : 'Giro, correr, báscula…', P.por]];
  const abaAtiva = abas.find(a => a[0] === edUI.aba) || abas[0];
  const icoAba = {div:'<svg viewBox="0 0 40 34"><path d="M4 8l14-5 18 5v22l-18 4-14-5z" fill="#f4f5f3" stroke="#4a5258"/><path d="M18 3v31M18 18l18-3" stroke="#4a5258"/><path d="M20 19h14v10l-14 3z" fill="#E2F16B" stroke="#4a5258"/></svg>',
    int:'<svg viewBox="0 0 40 34"><path d="M4 8l14-5 18 5v22l-18 4-14-5z" fill="#f4f5f3" stroke="#4a5258"/><path d="M20 10l14-2v6l-14 2zM20 18l14-2v6l-14 2zM20 26l14-2v5l-14 3z" fill="#E2F16B" stroke="#4a5258"/></svg>',
    por:'<svg viewBox="0 0 40 34"><path d="M4 8l14-5 18 5v22l-18 4-14-5z" fill="#E2F16B" stroke="#4a5258"/><path d="M18 3v31" stroke="#4a5258"/><path d="M14 16v5M22 16v5" stroke="#4a5258" stroke-width="1.6"/></svg>'};
  const estrutura = `<div class="edt-grade">
    <div class="edt-esq">
      <button class="edt-card edt-link" id="edPref"><span class="edt-link-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/></svg></span><span><b>Preferências de Construção</b><span class="muted">Espessuras e Detalhes Estruturais</span></span><span class="edt-chev">›</span></button>
      <section class="edt-card"><h3>Dimensões (mm)</h3><div class="edt-dims">${dimsHtml}</div>
        ${temP ? `<div class="edt-info"><div><span>Profundidade Total</span><b>${fmtN(m.P)} mm</b></div><div><span>Profund. Útil (Interna)</span><b>${fmtN(m.P - (cfgM._descFundo || 0))} mm</b></div></div>` : ''}
        ${edIlustracao(m)}</section>
      ${P.tamp ? `<section class="edt-card"><button class="edt-link" id="edTamp" aria-expanded="${edUI.tamp}"><span class="edt-link-ic tamp"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 6l6-3 8 3v14l-8 2-6-3z"/><path d="M11 3v19"/></svg></span><span><b>Adicionar Tamponamento / Acabamento</b>${m.tamp !== 'nenhum' ? `<span class="muted">${({esq:'Esquerdo', dir:'Direito', ambos:'Ambos os lados'})[m.tamp]}</span>` : ''}</span><span class="edt-chev">${edUI.tamp ? '⌄' : '›'}</span></button>
        ${edUI.tamp ? `<div class="linha"><span>Tamponamento</span>${seg('tamp', [['nenhum', 'Nenhum'], ['esq', 'Esquerdo'], ['dir', 'Direito'], ['ambos', 'Ambos']])}</div>` : ''}</section>` : ''}
    </div>
    <div class="edt-dir edt-card">
      ${P.abas ? `<div class="edt-abas" role="tablist">${abas.map(([k, n, d], i) => `<button role="tab" data-aba="${k}" aria-selected="${abaAtiva[0] === k}"><span class="edt-aba-ic">${icoAba[k]}</span><span><b><i>${i + 1}</i>${n.toUpperCase()}</b><span>${d}</span></span></button>`).join('')}</div>` : '<h3 style="margin:2px 0 8px">Configuração</h3>'}
      <div class="edt-palco"><div class="edt-palco-des">
      <div class="edt-ferr">
        <button class="edt-bt" id="edDividir" aria-pressed="${edUI.dividir !== false}" title="Mostrar as medidas internas dos vãos ao lado"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="16" rx="1"/><path d="M12 4v16"/></svg><span style="white-space:nowrap">Medidas internas</span></button>
        <span class="edt-vista seg" role="group" aria-label="Vista"><button data-vista="2d" aria-pressed="${edUI.vista !== '3d'}" title="Vista frontal em 2D"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="1.5"/><path d="M12 4v16M4 12h16" stroke-width="1.4"/></svg>2D</button><button data-vista="3d" aria-pressed="${edUI.vista === '3d'}" title="Vista em 3D (arraste para girar)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9" stroke-width="1.4"/></svg>3D</button></span>
        ${edUI.vista === '3d' ? `<span class="edt-3dferr"><button class="edt-bt" id="edCotas" aria-pressed="${edUI.cotas3d !== false}" title="Mostrar ou ocultar as cotas de largura, altura e profundidade no 3D"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 8v8M21 8v8M3 12h18M6 9.5L3 12l3 2.5M18 9.5L21 12l-3 2.5"/></svg>Cotas</button><button class="edt-bt" id="edEnq" title="Enquadrar o móvel inteiro e voltar o ângulo padrão"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 9V5h4M16 5h4v4M20 15v4h-4M8 19H4v-4"/><rect x="9" y="9" width="6" height="6" rx="1"/></svg>Enquadrar</button></span>` : ''}
        <button class="edt-bt" id="edEsp"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3v18M8 6H4v12h4M16 6h4v12h-4" stroke-dasharray="${edUI.esp ? '0' : '0'}"/></svg>Espelhar</button>
        <span class="edt-zoom"><button class="edt-bt ic" id="edOlho" aria-pressed="${edUI.frentes}" title="${edUI.frentes ? 'Ocultar portas e frentes' : 'Mostrar portas e frentes'}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>${edUI.frentes ? '' : '<path d="M3 3l18 18"/>'}</svg></button>
          <button class="edt-bt ic" id="edZm" aria-label="Diminuir">−</button>${edUI.vista === '3d' ? '' : `<b>${Math.round(edUI.zoom * 100)}%</b>`}<button class="edt-bt ic" id="edZp" aria-label="Aumentar">+</button>
          <button class="edt-bt ic" id="edFull" aria-label="Tela cheia"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg></button></span>
      </div>
      <div class="edt-dupla ${edUI.dividir === false ? 'so-um' : ''}"><div class="edt-tela ${edUI.vista === '3d' ? 'edt-3d' : ''}" id="edTela">${edUI.vista === '3d' ? '<p class="edt-3d-dica">Arraste para girar · roda do mouse ou dois dedos para aproximar</p>' : edDesenho(m)}</div>${edUI.dividir === false ? '' : edPainelVaos(m)}</div>
      <div class="edt-rod">
        <button class="edt-bt" id="edCroqui">Ver Croqui</button>
        ${editModo === 'proj' ? `<button class="edt-bt" id="edModelo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>Salvar</button>` : ''}
        <span class="edt-nome"><i>${idx}</i><input data-e="nome" value="${esc(m.nome)}" aria-label="Nome do módulo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg></span>
      </div></div>
      <div class="edt-ops">${abaAtiva[3].join('') || '<p class="muted small">Sem opções nesta etapa.</p>'}</div></div>
    </div></div>`;
  const aparencia = `<div class="edt-card edt-estreito">${editModo === 'modelo' ? '<p class="muted">As cores dos módulos novos vêm de Preferências de construção, em Estoque.</p>' : P.cores.map(([k, n]) => `<h3>${n}</h3>${swatches(k)}<p class="muted small">${esc(m[k])}</p>`).join('')}</div>`;
  const passos = [['movel', 'Móvel'], ['estrutura', 'Estrutura'], ['resumo', 'Resumo'], ['aparencia', 'Aparência'], ['amb3d', 'Ambiente 3D'], ['corte', 'Plano de Corte']];
  const iP = passos.findIndex(x => x[0] === edUI.passo);
  const prox = {estrutura:['resumo', 'Resumo →'], resumo:['aparencia', 'Aparência →'], aparencia:[editModo === 'proj' ? 'amb3d' : 'corte', editModo === 'proj' ? 'Ambiente 3D →' : 'Plano de corte →'], amb3d:['corte', 'Plano de corte →'], corte:[null, '✓ ' + rotSalvar]}[edUI.passo];
  const volta = {estrutura:edUI.doCatalogo ? '← Móvel' : '← Cancelar', resumo:'← Estrutura', aparencia:'← Resumo', amb3d:'← Aparência', corte:editModo === 'proj' ? '← Ambiente 3D' : '← Aparência'}[edUI.passo];
  el.innerHTML = `<header class="catt-bar"><button id="edX" aria-label="Fechar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h1>${titulo}</h1><button class="edcl-bt" id="edClaude" aria-label="Conversar com o Claude sobre este módulo"><span>✦</span><b>Claude</b></button></header>
    <div class="edt-corpo">${edUI.passo === 'amb3d' ? edAmb3D(m) : edUI.passo === 'corte' ? edPlano(m) : edUI.passo === 'estrutura' ? estrutura : edUI.passo === 'resumo' ? `<div class="edt-card edt-estreito"><h3>${esc(m.nome)}</h3><p class="muted small">${resumoCampos(m.tipo, m)} mm</p><div class="edt-res-acoes"><button class="btn" id="edPdfRes">Baixar resumo das peças (PDF)</button><button class="btn sec" id="edManual">Manual de montagem (PDF)</button><button class="btn sec" id="edMk">Ficha para marketplace</button></div>${edResumo(m)}</div>` : aparencia}</div>
    <footer class="edt-pe"><button class="btn sec" id="edVolta">${volta}</button>
      <ol class="edt-passos">${passos.filter(([k]) => k !== 'amb3d' || editModo === 'proj').map(([k, n], i) => `<li><button data-passo="${k}" class="${i < iP ? 'feito' : i === iP ? 'atual' : ''}" ${k === 'movel' && !edUI.doCatalogo ? 'disabled' : ''}><i>${i < iP ? '✓' : i + 1}</i>${n}</button></li>`).join('')}</ol>
      <button class="btn" id="edProx">${prox[1]}</button></footer>`;
  const corpo = el.querySelector('.edt-corpo'); corpo.scrollTop = rolagem;
  if (edUI.vista === '3d') montarEd3D(el.querySelector('#edTela'), m); else ligarVaos(el, m);
  el.querySelectorAll('[data-junta]').forEach(b => b.addEventListener('click', () => { lerTudo(); const k = b.dataset.junta; if (b.dataset.v) m[k] = b.dataset.v; else delete m[k]; renderEditor(); }));
  el.querySelectorAll('[data-vista]').forEach(b => b.addEventListener('click', () => { if (b.dataset.vista === '3d' && !CE.libera('A vista 3D do módulo')) return; lerTudo(); edUI.vista = b.dataset.vista; salvarPrefEd('vista', edUI.vista); renderEditor(); }));
  const aplica = i => {
    const k = i.dataset.e;
    if (k === 'nome') { m.nome = i.value.trim() || T.nome; return; }
    const lim = {desloc:[0, 1200], L:[50, 2750], L2:[200, 2750], A:[50, 2750], P:[20, 1200], elev:[0, 2600], portaCanto:[150, 1200], ripa:[10, 300], ripaLarga:[60, 900], altInf:[0, 1200], altForno:[300, 900], altMicro:[250, 700], nichoSup:[200, 1000]}[k] || [0, 9999];
    const v = parseInt(String(i.value).replace(/\D/g, ''), 10);
    m[k] = clamp(isNaN(v) ? m[k] : v, lim[0], lim[1]); i.value = m[k];
  };
  const lerTudo = () => el.querySelectorAll('[data-e]').forEach(aplica);
  el.querySelectorAll('[data-e]').forEach(i => {
    i.addEventListener('change', () => { aplica(i); if (i.dataset.e !== 'nome') renderEditor(); });
    i.addEventListener('keydown', e => { if (e.key === 'Enter') i.blur(); });
    if (i.dataset.e !== 'nome') { i.addEventListener('focus', () => { i.select(); i._sel = true; }); i.addEventListener('mouseup', e => { if (i._sel) { e.preventDefault(); i._sel = false; } }); }
  });
  el.querySelectorAll('[data-seg]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.seg, v = b.dataset.v;
    lerTudo(); const antesTot = m.medTotal === true;
    m[k] = (k === 'esp' || k === 'espFrente') ? +v : (k === 'fundo' || k === 'engrossada' || k === 'tapaVista' || k === 'estrado' || k === 'medTotal' || k === 'prefuro') ? v === 'true' : v;
    if (k === 'medTotal' && antesTot !== m.medTotal) { const N = m.nEscada || 3, d = +m.desloc || 0; if (m.medTotal) { m.L = Math.round(+m.L + d); m.A = Math.round(+m.A * N); } else { m.L = Math.max(50, Math.round(+m.L - d)); m.A = Math.round(+m.A / N); } }
    renderEditor();
  }));
  el.querySelectorAll('[data-st]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.st, [mn, mx] = LIM_ST[k] || [0, 20];
    lerTudo(); m[k] = clamp((m[k] || 0) + +b.dataset.d, mn, mx); renderEditor();
  }));
  el.querySelectorAll('[data-cor]').forEach(b => b.addEventListener('click', () => { lerTudo(); m[b.dataset.cor] = b.dataset.v; renderEditor(); }));
  el.querySelectorAll('[data-aba]').forEach(b => b.addEventListener('click', () => { lerTudo(); edUI.aba = b.dataset.aba; renderEditor(); }));
  el.querySelectorAll('[data-passo]').forEach(b => b.addEventListener('click', () => {
    lerTudo();
    if (b.dataset.passo === 'movel') { fecharEditor(); abrirCatalogo(''); return; }
    edUI.passo = b.dataset.passo; el.querySelector('.edt-corpo').scrollTop = 0; renderEditor();
  }));
  const on = (id, f) => el.querySelector(id)?.addEventListener('click', f);
  on('#edX', fecharEditor);
  on('#edClaude', () => abrirClaudeModulo());
  on('#edCmp', () => { lerTudo(); compararMD(m); });
  on('#edDividir', () => { lerTudo(); edUI.dividir = edUI.dividir === false; renderEditor(); });
  el.querySelectorAll('[data-vmed]').forEach(b => b.addEventListener('click', () => { lerTudo(); edUI.vaoMed = b.dataset.vmed; renderEditor(); }));
  el.querySelectorAll('[data-vtrava]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); lerTudo(); alternarTravaVao(m, b.dataset.vtrava); renderEditor(); }));
  el.querySelectorAll('[data-vsel]').forEach(b => b.addEventListener('click', () => { lerTudo(); const i = +b.dataset.vsel; edUI.vaoSel = edUI.vaoSel === i ? null : i; renderEditor(); }));
  el.querySelectorAll('[data-sala3]').forEach(b => b.addEventListener('click', () => { edUI.sala3 = b.dataset.sala3; renderEditor(); }));
  on('#edAbrir3D', () => colocarNoAmbiente(m, edUI.sala3 || 'quarto'));
  el.querySelectorAll('[data-otim]').forEach(b => b.addEventListener('click', () => { db.cfg.otimizacao = b.dataset.v; mudouCfg(); renderEditor(); }));
  on('#edDxf', () => { const gr = edUI._plano || []; if (!gr.some(g => g.chapas.length)) { toast('Nada para exportar'); return; } const files = arquivosCNC(gr, `${ascii(m.nome).replace(/\s+/g, '_')}_`, m.nome, db.cfg); baixar(`CNC ${ascii(m.nome)}.zip`, zipStore(files)); });
  on('#edPdfPl', () => { const gr = edUI._plano || []; if (!gr.some(g => g.chapas.length)) { toast('Nada para exportar'); return; } const pdf = pdfPlanoCorte(m.nome, gr, db.cfg); if (!pdf) { toast('O gerador de PDF não carregou.'); return; } baixar(`Plano de corte ${ascii(m.nome)}.pdf`, pdf); });
  on('#edCsvPl', () => { const linhas = [['Peça', 'Material', 'Comprimento', 'Largura', 'Qtd']]; (gerarModulo(m, db.cfg).pecas || []).forEach(p => linhas.push([p.nome, p.mat, p.c, p.l, p.q])); baixar(`Corte ${ascii(m.nome)}.csv`, new TextEncoder().encode('\ufeff' + linhas.map(l => l.map(x => `"${String(x).replace(/"/g, '""')}"`).join(';')).join('\n'))); });
  on('#edMk', () => { lerTudo(); fichaMarketplace(m); });
  on('#edManProj', () => { lerTudo(); if (!editId) { toast('Gerando o manual…'); setTimeout(() => { const pdf = pdfManualMontagem(m); if (!pdf) { toast('O gerador de PDF não carregou.'); return; } baixar(`Manual de montagem ${ascii(m.nome)}.pdf`, pdf); }, 30); return; } toast('Gerando o manual…'); setTimeout(() => { const pdf = pdfManualProjeto(); if (!pdf) { toast('Nenhum módulo no projeto.'); return; } baixar(`Manual de montagem ${ascii(projAtual().nome)}.pdf`, pdf); }, 30); });
  on('#edEtq', () => { lerTudo(); etiquetasModulo(m); });
  on('#edEtqAv', () => { lerTudo(); abrirEtiquetaAvulsa(m); });
  on('#edManual', () => { lerTudo(); toast('Gerando o manual…'); setTimeout(() => { const pdf = pdfManualMontagem(m); if (!pdf) { toast('O gerador de PDF não carregou.'); return; } baixar(`Manual de montagem ${ascii(m.nome)}.pdf`, pdf); }, 30); });
  on('#edPdfRes', () => { lerTudo(); const pdf = pdfResumoModulo(m); if (!pdf) { toast('O gerador de PDF não carregou.'); return; } baixar(`Resumo das pecas ${ascii(m.nome)}.pdf`, pdf); });
  on('#edLimparDiv', () => { lerTudo(); const antes = m.div; delete m.div; m.vaos = 1; m.prat = 0; edUI.sel = null; renderEditor(); toast('Divisões removidas', () => { m.div = antes; renderEditor(); }); });
  on('#edVolta', () => {
    lerTudo();
    if (edUI.passo === 'estrutura') { fecharEditor(); if (edUI.doCatalogo) abrirCatalogo(''); return; }
    edUI.passo = edUI.passo === 'corte' ? (editModo === 'proj' ? 'amb3d' : 'aparencia') : edUI.passo === 'amb3d' ? 'aparencia' : edUI.passo === 'aparencia' ? 'resumo' : 'estrutura'; renderEditor();
  });
  on('#edProx', () => { lerTudo(); if (prox[0]) { edUI.passo = prox[0]; renderEditor(); el.querySelector('.edt-corpo').scrollTop = 0; } else salvarEditor(); });
  on('#edPref', () => { lerTudo(); if (['caixa', 'cantoL', 'cama', 'mesa', 'painel', 'torre'].includes(kindDe(m.tipo)) || TIPOS[m.tipo]?.cm) abrirPrefConstrucao(m.tipo); else abrirModelo(m.tipo); });
  on('#edTamp', () => { lerTudo(); edUI.tamp = !edUI.tamp; renderEditor(); });
  on('#edEsp', () => { lerTudo(); if (T.canto) m.ladoCanto = m.ladoCanto === 'esq' ? 'dir' : 'esq'; edUI.esp = !edUI.esp; renderEditor(); });
  on('#edCotas', () => { lerTudo(); edUI.cotas3d = edUI.cotas3d === false; salvarPrefEd('cotas', edUI.cotas3d ? '1' : '0'); renderEditor(); });
  on('#edEnq', () => { ED3.cam = {theta:-0.65, phi:1.05, r:0, auto:true}; desenharEd3D(); });
  on('#edOlho', () => { lerTudo(); edUI.frentes = !edUI.frentes; renderEditor(); });
  on('#edZm', () => { if (edUI.vista === '3d' && ED3.R) { ED3.cam.auto = false; ED3.cam.r = clamp(ED3.cam.r * 1.2, ED3.R.raio * 0.8, ED3.R.raio * 8); desenharEd3D(); return; } lerTudo(); edUI.zoom = Math.max(0.5, +(edUI.zoom - 0.25).toFixed(2)); renderEditor(); });
  on('#edZp', () => { if (edUI.vista === '3d' && ED3.R) { ED3.cam.auto = false; ED3.cam.r = clamp(ED3.cam.r / 1.2, ED3.R.raio * 0.8, ED3.R.raio * 8); desenharEd3D(); return; } lerTudo(); edUI.zoom = Math.min(3, +(edUI.zoom + 0.25).toFixed(2)); renderEditor(); });
  on('#edFull', () => { const tl = $('#edTela'); if (document.fullscreenElement) document.exitFullscreen(); else tl.requestFullscreen?.().catch(() => toast('Tela cheia não disponível aqui.')); });
  on('#edCroqui', () => {
    lerTudo();
    const u = typeof thumbModulo === 'function' && !SEM_3D.includes(kind) ? thumbModulo({tipo:m.tipo, extra:{...m, id:'croqui'}, base:true}) : null;
    const s = abrirSheet(`<h2>Croqui: ${esc(m.nome)}</h2>${u ? `<img src="${u}" alt="Vista 3D do módulo" style="width:100%;max-width:640px;display:block;margin:0 auto;border-radius:10px;border:1px solid var(--line);background:#fff">` : `<div style="max-width:420px;margin:0 auto">${edDesenho(m)}</div>`}
      <p class="muted small">${resumoCampos(m.tipo, m)} mm. Medidas da caixa; confira na obra antes de cortar.</p><div class="acoes"><button class="btn sec" id="crqOk">Fechar</button></div>`);
    $('#sheet').classList.add('larga'); s.style.zIndex = 62; $('#sheetBg').style.zIndex = 61;
    $('#crqOk').addEventListener('click', () => { fecharSheet(); s.style.zIndex = ''; $('#sheetBg').style.zIndex = ''; });
  });
  on('#edModelo', () => {
    lerTudo();
    const campos = {}; [...CAMPOS_MODELO, 'cor', 'corFrente'].forEach(k => { if (m[k] !== undefined) campos[k] = m[k]; });
    db.modelosExtra.push({id:uid(), nome:m.nome, base:m.tipo, campos}); salvar();
    toast(`“${m.nome}” agora aparece em Salvos`);
  });
}
function ligarVaos(el, m) {
  const tela = el.querySelector('#edTela'); if (!tela || kindDe(m.tipo) !== 'caixa') return;
  tela.classList.toggle('modo-div', edUI.aba === 'div' || edUI.aba === 'int');
  tela.classList.toggle('modo-por', edUI.aba === 'por');
  tela.addEventListener('click', e => {
    if (edUI.aba === 'int' || edUI.aba === 'por') { const v = e.target.closest('[data-vao]'); if (v) { edUI.sel = v.dataset.vao; renderEditor(); (edUI.aba === 'int' ? abrirInternos : abrirPortasVao)(m, v.dataset.vao); } return; }
    if (edUI.aba !== 'div' || e.target.closest('.vao-pop')) return;
    const v = e.target.closest('[data-vao]');
    if (!v) { if (edUI.sel) { edUI.sel = null; renderEditor(); } return; }
    edUI.sel = edUI.sel === v.dataset.vao ? null : v.dataset.vao; renderEditor();
  });
  if (edUI.aba !== 'div' || !edUI.sel) return;
  const alvo = tela.querySelector(`[data-vao="${edUI.sel}"]`);
  if (!alvo) { edUI.sel = null; return; }
  const raiz = arvoreDiv(m), cam = edUI.sel, pai = cam === 'r' ? null : noDiv(raiz, cam.split('.').slice(0, -1).join('.'));
  const pop = document.createElement('div'); pop.className = 'vao-pop'; pop.setAttribute('role', 'toolbar'); pop.setAttribute('aria-label', 'Dividir vão');
  pop.innerHTML = `<button data-op="v"><span class="vp-ic"><svg viewBox="0 0 28 28"><circle cx="14" cy="14" r="12.5"/><path d="M11.5 2.5v23M16.5 2.5v23" class="vp-l"/><rect x="11.5" y="2.5" width="5" height="23" class="vp-f"/></svg></span>Em Pé</button>
    <button data-op="h"><span class="vp-ic"><svg viewBox="0 0 28 28"><circle cx="14" cy="14" r="12.5"/><rect x="2.5" y="11.5" width="23" height="5" class="vp-f"/><path d="M2.5 11.5h23M2.5 16.5h23" class="vp-l"/></svg></span>Deitada</button>
    <button data-op="aj" ${pai ? '' : 'disabled'}><span class="vp-ic"><svg viewBox="0 0 28 28"><circle cx="14" cy="14" r="12.5"/><path d="M8 10h12M8 18h12" class="vp-l"/><circle cx="17" cy="10" r="2" class="vp-b"/><circle cx="11" cy="18" r="2" class="vp-b"/></svg></span>Ajustar</button>
    <button data-op="rm" class="rm" ${pai ? '' : 'disabled'}><span class="vp-ic"><svg viewBox="0 0 28 28"><circle cx="14" cy="14" r="12.5"/><path d="M9 10h10M12 10V8.5h4V10M10.5 10l.8 9.5h5.4l.8-9.5" class="vp-l"/></svg></span>Remover</button>`;
  tela.appendChild(pop);
  const rt = tela.getBoundingClientRect(), ra = alvo.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
  let top = ra.top - rt.top - ph - 10, left = ra.left - rt.left + ra.width / 2 - pw / 2;
  if (top < 6) { top = Math.max(6, ra.top - rt.top + 8); pop.classList.add('dentro'); }
  pop.style.top = top + 'px'; pop.style.left = clamp(left, 6, rt.width - pw - 6) + 'px';
  const guardar = () => { if (!m.div) { m.div = JSON.parse(JSON.stringify(raiz)); m.vaos = 1; m.prat = 0; } return m.div; };
  const trocar = (r0, c, novo) => { if (c === 'r') m.div = novo; else { const p = noDiv(r0, c.split('.').slice(0, -1).join('.')); p.n[+c.split('.').pop()] = novo; } };
  pop.querySelectorAll('[data-op]').forEach(b => b.addEventListener('click', e => {
    e.stopPropagation();
    const op = b.dataset.op, r0 = guardar();
    if (op === 'v' || op === 'h') { abrirAddDiv(op, q => { const r1 = guardar(), pr = edUI.divPref[op], no = {o:op, n:Array.from({length:q + 1}, () => ({}))}; if (op === 'h') no.tp = pr.rec ? 'prat' : 'fixa'; else if (pr.rec) no.rec = true; if (pr.dup) no.dup = true; trocar(r1, cam, no); edUI.sel = cam + '.0'; renderEditor(); }); return; }
    const pc = cam.split('.').slice(0, -1).join('.'), p = noDiv(m.div, pc), i = +cam.split('.').pop();
    if (op === 'rm') {
      if (p.n.length > 2) { p.n.splice(i, 1); if (p.s) p.s.splice(i, 1); edUI.sel = pc + '.' + Math.max(0, i - 1); }
      else { trocar(m.div, pc, p.n[1 - i]); edUI.sel = pc; }
      if (m.div && !m.div.o && !m.div.int && !m.div.porta) delete m.div;
      renderEditor(); return;
    }
    if (op === 'aj') ajustarDiv(m, pc);
  }));
}
function ilusDiv(op, rec) {
  const cor = rec ? '#D6F05A' : '#F4F5F3', fio = '#5D696F';
  const caixa = `<path d="M6 10h86l8 -8M6 10l8-8h86v62l-8 8H6z" fill="#fff" stroke="${fio}"/><path d="M6 10v62M92 10v62" fill="none" stroke="${fio}"/><path d="M14 2v58l-8 12M14 60h86" fill="none" stroke="${fio}" stroke-opacity=".5"/>`;
  const div = op === 'v'
    ? `<path d="M${rec ? 52 : 48} ${rec ? 6 : 10}l${rec ? 6 : 8} -${rec ? 4 : 8}v58l-${rec ? 6 : 8} ${rec ? 6 : 12}z" fill="${cor}" stroke="${fio}"/><path d="M${rec ? 52 : 48} ${rec ? 6 : 10}v${rec ? 66 : 62}" stroke="${fio}"/>`
    : `<path d="M${rec ? 10 : 6} ${rec ? 38 : 42}l${rec ? 6 : 8} -${rec ? 4 : 8}h${rec ? 80 : 86}l-${rec ? 6 : 8} ${rec ? 4 : 8}z" fill="${cor}" stroke="${fio}"/>`;
  const zoom = op === 'v'
    ? `<circle cx="132" cy="58" r="26" fill="#fff" stroke="${fio}"/><clipPath id="zc${op}${rec}"><circle cx="132" cy="58" r="26"/></clipPath><g clip-path="url(#zc${op}${rec})"><path d="M100 74h70" stroke="${fio}" stroke-width="2"/><rect x="${rec ? 128 : 122}" y="${rec ? 36 : 30}" width="8" height="${rec ? 36 : 44}" fill="${cor}" stroke="${fio}"/>${rec ? '' : '<path d="M122 30v44M130 30v44" stroke="' + fio + '"/>'}<path d="M112 32v42" stroke="${fio}"/></g>`
    : `<circle cx="132" cy="58" r="26" fill="#fff" stroke="${fio}"/><clipPath id="zc${op}${rec}"><circle cx="132" cy="58" r="26"/></clipPath><g clip-path="url(#zc${op}${rec})"><path d="M112 32v50" stroke="${fio}" stroke-width="2"/><rect x="112" y="54" width="${rec ? 40 : 52}" height="7" fill="${cor}" stroke="${fio}"/><path d="M${rec ? 158 : 164} 40v40" stroke="${fio}" stroke-dasharray="3 2"/></g>`;
  return `<svg viewBox="0 0 170 90" class="ad-ilu" aria-hidden="true">${caixa}${div}${zoom}<path d="M40 80q30 8 64 -6" fill="none" stroke="${fio}" stroke-opacity=".6"/><path d="M40 80l4 -4M40 80l5 2" stroke="${fio}" stroke-opacity=".6"/></svg>`;
}
function abrirAddDiv(op, aplicar) {
  const pr = edUI.divPref[op], ehV = op === 'v';
  document.querySelector('.ad-fundo')?.remove();
  const f = document.createElement('div'); f.className = 'ad-fundo';
  const cards = ehV ? [[false, 'Divisória', '(Rente à Caixa)', 'Vai até a frente da caixa, no mesmo plano das laterais. Com portas sobrepostas, a porta encosta nela.'], [true, 'Divisão', '(Recuada)', `Fica ${fmtN(db.cfg.recuoPrat)} mm para dentro. As portas passam por cima dela.`]]
    : [[false, 'Divisória', '(Rente à Caixa)', 'Divisória deitada fixa, até a frente da caixa, sem folga.'], [true, 'Prateleira', '(Recuada)', `Prateleira com recuo de ${fmtN(db.cfg.recuoPrat)} mm e folga lateral; as portas passam por cima dela.`]];
  const tipos = [[false, 'Divisória/ Prateleira SIMPLES', 'Uma chapa na espessura da caixa.'], [true, 'Divisória/ Prateleira DUPLA', 'Duas chapas coladas (engrossada), para vãos grandes ou carga pesada.']];
  const desenhar = () => {
    f.innerHTML = `<div class="ad-modal" role="dialog" aria-modal="true" aria-labelledby="adTit">
      <div class="ad-cab"><h2 id="adTit">Adicionar ${ehV ? 'Divisória em Pé' : 'Divisória Deitada'}</h2><button class="ad-x" aria-label="Fechar">×</button></div>
      <div class="ad-corpo">
        <div class="ad-cards">${cards.map(([rec, b, r, d]) => `<button class="ad-card" data-rec="${rec}" aria-pressed="${pr.rec === rec}">${ilusDiv(op, rec)}<span class="ad-i" title="${esc(d)}">i</span><span class="ad-nm"><b>${b}</b> ${r}</span></button>`).join('')}</div>
        <p class="ad-info"><span class="ad-i s">i</span>Portas passam POR CIMA de Prateleiras/ Divisões Recuadas.</p>
        <button class="ad-link" id="adEnt" aria-expanded="${!!f._ent}">Entenda a Diferença</button>
        ${f._ent ? `<div class="ad-exp">${cards.map(c => `<p><b>${c[1]} ${c[2]}:</b> ${c[3]}</p>`).join('')}</div>` : ''}
        <h3>Quantidade de Divisórias/ Prateleiras</h3>
        <div class="ad-qtd">${[1, 2, 3, 4, 5, 6].map(n => `<button data-q="${n}">${n}</button>`).join('')}</div>
        <button class="ad-tipo" id="adTipo" aria-expanded="${!!f._tipo}"><span class="ad-tipo-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"${ehV ? '' : ' style="transform:rotate(90deg)"'}><path d="M5 4v16M9 4v16M15 4v16M19 4v16" stroke-opacity=".6"/><rect x="${pr.dup ? 7.5 : 8.5}" y="4" width="${pr.dup ? 3.5 : 1.5}" height="16" fill="currentColor"/></svg></span><span><b>Alterar Tipo de Divisória</b><span>${tipos.find(x => x[0] === pr.dup)[1]}</span></span><span class="ad-chev">${f._tipo ? '⌃' : '⌄'}</span></button>
        ${f._tipo ? `<div class="ad-tipos">${tipos.map(([d, n, x]) => `<button data-dup="${d}" aria-pressed="${pr.dup === d}"><b>${n}</b><span>${x}</span></button>`).join('')}</div>` : ''}
      </div></div>`;
    const fechar = () => { f.remove(); document.removeEventListener('keydown', esc1); };
    f.querySelector('.ad-x').addEventListener('click', fechar);
    f.querySelectorAll('[data-rec]').forEach(b => b.addEventListener('click', () => { pr.rec = b.dataset.rec === 'true'; desenhar(); }));
    f.querySelectorAll('[data-dup]').forEach(b => b.addEventListener('click', () => { pr.dup = b.dataset.dup === 'true'; desenhar(); }));
    f.querySelector('#adEnt').addEventListener('click', () => { f._ent = !f._ent; desenhar(); });
    f.querySelector('#adTipo').addEventListener('click', () => { f._tipo = !f._tipo; desenhar(); });
    f.querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', () => { fechar(); aplicar(+b.dataset.q); }));
    f._fechar = fechar;
  };
  const esc1 = e => { if (e.key === 'Escape') f._fechar && f._fechar(); };
  document.addEventListener('keydown', esc1);
  f.addEventListener('click', e => { if (e.target === f) f._fechar(); });
  document.body.appendChild(f); desenhar();
  f.querySelector('[data-q="1"]').focus();
}
function letrasDiv(raiz) {
  const mp = {}; let k = 0;
  const vai = (n, c) => { if (!n || !n.o) return; mp[c] = String.fromCharCode(65 + (k++ % 26)); n.n.forEach((f, i) => vai(f, c + '.' + i)); };
  vai(raiz, 'r'); return mp;
}
function ajustarDiv(m, cam) {
  const no = noDiv(m.div, cam); if (!no || !no.o) return;
  const cfg = cfgModulo(m, db.cfg), t = +m.esp, tl = cfg._lateralDupla ? 2 * t : t;
  const hInt = m.A - (cfg._rodape ? cfg._rodape.h : 0) - (m.aberto !== 'base' ? t : 0) - (m.aberto !== 'topo' ? t : 0), wInt = m.L - 2 * tl;
  const ehV = no.o === 'v', n = no.n.length, letra = letrasDiv(m.div)[cam] || 'A', MIN = 80;
  const W = {s:(no.s || []).slice(0, n), fix:(no.fix || []).slice(0, n - 1), face:(no.face || []).slice(0, n - 1), rec:!!no.rec, dup:!!no.dup, tp:no.tp || 'prat'};
  while (W.s.length < n) W.s.push(null);
  const padraoFix = construcaoDe(m.tipo).metodoFix || 'minifix';
  const geo = () => {
    const tmp = JSON.parse(JSON.stringify(m.div)), nn = noDiv(tmp, cam);
    nn.s = W.s.some(v => v > 0) ? W.s.slice() : undefined; if (!nn.s) delete nn.s;
    nn.dup = W.dup; if (!ehV) nn.tp = W.tp; else nn.rec = W.rec;
    const L0 = layoutDiv(tmp, 0, 0, wInt, hInt, t, 'r'), box = (L0.nos || {})[cam] || {x:0, y:0, w:wInt, h:hInt};
    const filhos = Array.from({length:n}, (_, i) => { const vs = L0.vaos.filter(v => v.cam === cam + '.' + i || v.cam.startsWith(cam + '.' + i + '.')), sub = (L0.nos || {})[cam + '.' + i];
      const bx = sub || (vs[0] ? {x:vs[0].x, y:vs[0].y, w:vs[0].w, h:vs[0].h} : {x:0, y:0, w:0, h:0}); return bx; });
    const divs = (ehV ? L0.vert : L0.horiz).filter(d => d.cam === cam);
    const dentro = (x, y) => x >= box.x - 0.5 && x <= box.x + box.w + 0.5 && y >= box.y - 0.5 && y <= box.y + box.h + 0.5;
    const outros = [...L0.vert, ...L0.horiz].filter(d => d.cam !== cam && d.cam.startsWith(cam + '.') && dentro(d.x, d.y));
    const tt = W.dup ? 2 * t : t, tot = (ehV ? box.w : box.h) - (n - 1) * tt;
    return {box, filhos, divs, outros, tt, tot};
  };
  const medida = (G, i) => ehV ? G.filhos[i].w : G.filhos[i].h;
  const nTrav = () => W.s.filter(v => v > 0).length;
  const liberar = i => { if (W.s[i] > 0 || nTrav() < n - 1) return; let j = -1; for (let k = n - 1; k >= 0; k--) if (k !== i && W.s[k] > 0) { j = k; break; } if (j >= 0) W.s[j] = null; };
  const faixa = (G, i) => { const outrosTrav = W.s.reduce((a, v, j) => a + (j !== i && v > 0 ? v : 0), 0), livres = W.s.filter((v, j) => j !== i && !(v > 0)).length; return [MIN, Math.max(MIN, Math.floor(G.tot - outrosTrav - livres * MIN))]; };
  const f = document.createElement('div'); f.className = 'ad-fundo';
  document.body.appendChild(f);
  const fechar = () => { f.remove(); document.removeEventListener('keydown', esc1); };
  const esc1 = e => { if (e.key === 'Escape') fechar(); };
  document.addEventListener('keydown', esc1);
  const desenhar = () => {
    const G = geo(), B = G.box, pad = Math.max(B.w, B.h) * 0.06 + 20, fs = Math.max(B.w, B.h) * 0.022 + 6;
    const Y = y => B.y + B.h - (y - B.y); // inverte dentro da caixa do grupo
    const rr = (x, y, w, h, c) => `<rect x="${x.toFixed(1)}" y="${(Y(y + h)).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" class="${c}"/>`;
    const seta = (x1, y1, x2, y2, txt, vert) => `<g class="ed-cota"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><path d="${vert ? `M${x1 - fs * 0.3} ${y1 + fs * 0.5}L${x1} ${y1}L${x1 + fs * 0.3} ${y1 + fs * 0.5}M${x2 - fs * 0.3} ${y2 - fs * 0.5}L${x2} ${y2}L${x2 + fs * 0.3} ${y2 - fs * 0.5}` : `M${x1 + fs * 0.5} ${y1 - fs * 0.3}L${x1} ${y1}L${x1 + fs * 0.5} ${y1 + fs * 0.3}M${x2 - fs * 0.5} ${y2 - fs * 0.3}L${x2} ${y2}L${x2 - fs * 0.5} ${y2 + fs * 0.3}`}"/>
      <text x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2}" font-size="${fs}" ${vert ? `transform="rotate(-90 ${(x1 + x2) / 2} ${(y1 + y2) / 2})"` : ''} dy="${fs * 0.35}">${fmtN(Math.round((vert ? Math.abs(y2 - y1) : Math.abs(x2 - x1)) + 4))}</text></g>`;
    let g = `<rect x="${B.x}" y="${B.y}" width="${B.w}" height="${B.h}" class="ed-reg"/>`;
    G.outros.forEach(d => { g += rr(d.x, d.y, d.w, d.h, 'ed-outro'); });
    G.divs.forEach((d, i) => { g += rr(d.x, d.y, d.w, d.h, 'ed-div'); });
    G.filhos.forEach((c, i) => {
      const cx = c.x + c.w / 2, top = Y(c.y + c.h);
      g += `<text x="${cx}" y="${ehV ? Y(c.y) - fs * 0.6 : top + c.h / 2}" font-size="${fs * 1.15}" class="ed-rot" dy="${ehV ? 0 : fs * 0.4}">${letra}${i + 1}${W.s[i] > 0 ? ' 🔒' : ''}</text>`;
      if (W.s[i] > 0) g += rr(c.x + 1, c.y + 1, c.w - 2, c.h - 2, 'ed-trav');
      if (ehV) g += seta(c.x + 2, B.y + B.h * 0.03 + fs, c.x + c.w - 2, B.y + B.h * 0.03 + fs, '', false);
      else g += seta(c.x + c.w * 0.2, top + 2, c.x + c.w * 0.2, top + c.h - 2, '', true);
    });
    if (ehV) { g += seta(B.x + 2, B.y + B.h * 0.9, B.x + B.w - 2, B.y + B.h * 0.9, '', false); g += seta(B.x + B.w * 0.88, B.y + 2, B.x + B.w * 0.88, B.y + B.h - 2, '', true); }
    else { g += seta(B.x + 2, B.y + fs * 1.4, B.x + B.w - 2, B.y + fs * 1.4, '', false); g += seta(B.x + B.w * 0.88, B.y + 2, B.x + B.w * 0.88, B.y + B.h - 2, '', true); }
    G.divs.forEach((d, i) => { const hx = d.x + d.w / 2, hy = Y(d.y + d.h / 2), r0 = Math.max(B.w, B.h) * 0.035 + 8;
      g += `<g class="ed-alca" data-alca="${i}" transform="translate(${hx} ${hy})"><circle r="${r0}"/><path d="${ehV ? `M${-r0 * 0.55} 0H${r0 * 0.55}M${-r0 * 0.3} ${-r0 * 0.25}L${-r0 * 0.55} 0L${-r0 * 0.3} ${r0 * 0.25}M${r0 * 0.3} ${-r0 * 0.25}L${r0 * 0.55} 0L${r0 * 0.3} ${r0 * 0.25}` : `M0 ${-r0 * 0.55}V${r0 * 0.55}M${-r0 * 0.25} ${-r0 * 0.3}L0 ${-r0 * 0.55}L${r0 * 0.25} ${-r0 * 0.3}M${-r0 * 0.25} ${r0 * 0.3}L0 ${r0 * 0.55}L${r0 * 0.25} ${r0 * 0.3}`}"/></g>`; });
    const lim = nTrav() >= n - 1;
    const icoTam = ehV ? ICO_DIM.L : ICO_DIM.A;
    f.innerHTML = `<div class="ad-modal ed-modal" role="dialog" aria-modal="true" aria-labelledby="edgTit">
      <div class="ad-cab"><h2 id="edgTit">Editar Divisórias do Grupo <b class="ed-letra">${letra}</b></h2><button class="ad-x" aria-label="Fechar">×</button></div>
      <div class="ed-grade">
        <div class="ed-tela"><svg viewBox="${B.x - pad} ${B.y - pad} ${B.w + 2 * pad} ${B.h + 2 * pad}" class="ed-svg" role="img" aria-label="Divisórias do grupo ${letra}"><g style="stroke-width:${Math.max(B.w, B.h) / 400}">${g}</g></svg></div>
        <div class="ed-lado">
          ${lim ? '<p class="ed-aviso">⚠ Limite máximo de vãos travados atingido!</p>' : '<p class="ed-aviso ok">Ajuste (digitando ou arrastando a divisória) e toque no cadeado para fixar o vão: ele guarda a medida mesmo se o móvel mudar de tamanho. Os vãos abertos dividem o espaço que sobra.</p>'}
          ${G.filhos.map((c, i) => { const [mn, mx] = faixa(G, i), trav = W.s[i] > 0, bloq = false;
            return `<div class="ed-campo"><div class="ed-campo-r"><span>${ehV ? 'Largura' : 'Altura'} do Vão <b class="ed-letra">${letra}${i + 1}</b></span><small>Entre ${fmtN(mn)} e ${fmtN(mx)} mm</small></div>
              <div class="ed-in"><span class="edt-dim-ic">${icoTam}</span><input data-vi="${i}" inputmode="numeric" value="${Math.round(medida(G, i))}" ${bloq ? 'disabled title="Destrave outro vão para editar este"' : ''} aria-label="Medida do vão ${letra}${i + 1}"><span class="muted">mm</span>
              <button class="ed-cad" data-trava="${i}" aria-pressed="${trav}" ${bloq ? 'disabled' : ''} title="${trav ? 'Destravar' : 'Travar esta medida'}">${trav ? '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 10V7a5 5 0 0 1 10 0v3h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zm2 0h6V7a3 3 0 0 0-6 0z"/></svg>' : '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 10V7a5 5 0 0 1 9.6-2l-1.8.9A3 3 0 0 0 9 7v3h9a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1z"/></svg>'}</button></div></div>`; }).join('')}
          <h3 class="ed-sec"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>Dispositivos de Montagem</h3>
          ${G.divs.map((d, i) => `<div class="ed-disp"><b>${ehV ? 'Divisória' : W.tp === 'prat' ? 'Prateleira' : 'Divisória deitada'} ${i + 1}</b>
            <div class="ed-disp-l"><svg viewBox="0 0 60 20" class="ed-paraf"><path d="M4 10h40" stroke="#B8962E" stroke-width="5" stroke-linecap="round"/><path d="M10 6l3 8M16 6l3 8M22 6l3 8M28 6l3 8M34 6l3 8" stroke="#8A6E1E" stroke-width="1.2"/><path d="M44 5h6v10h-6z" fill="#C9A43A"/><path d="M44 10l12 0" stroke="#8A6E1E" stroke-width="1.5"/></svg>
            <label class="f" style="margin:0;flex:1"><span>Dispositivo de montagem</span><select class="in" data-fix="${i}">${[['', `Padrão da construção (${NOME_FIX[padraoFix] || padraoFix})`], ...OPS_FIX].map(([k, r]) => `<option value="${k}" ${(W.fix[i] || '') === k ? 'selected' : ''}>${k ? (NOME_FIX[k] || r) : r}</option>`).join('')}</select></label></div>
            <div class="ed-disp-l"><svg viewBox="0 0 60 40" class="ed-face"><path d="M8 8h44v6H8z" fill="#E6E9EC" stroke="#7a8388"/><path d="M14 14v20M46 14v20" stroke="#7a8388" stroke-width="3"/>${ehV ? '<path d="M24 24h12M30 20l6 4-6 4" stroke="#3B4FE0" stroke-width="2" fill="none"/>' : (W.face[i] === 'cima' ? '<path d="M22 4v-0M22 2v8M18 6l4 4 4-4M38 2v8M34 6l4 4 4-4" stroke="#3B4FE0" stroke-width="2" fill="none"/>' : '<path d="M22 32v-14M18 22l4-4 4 4M38 32v-14M34 22l4-4 4 4" stroke="#3B4FE0" stroke-width="2" fill="none"/>')}</svg>
            <label class="f" style="margin:0;flex:1"><span>Lado da face do dispositivo de montagem</span><select class="in" data-face="${i}">${(ehV ? [['esq', 'Pela ESQUERDA'], ['dir', 'Pela DIREITA']] : [['baixo', 'Por BAIXO'], ['cima', 'Por CIMA']]).map(([k, r]) => `<option value="${k}" ${(W.face[i] || (ehV ? 'esq' : 'baixo')) === k ? 'selected' : ''}>${r}</option>`).join('')}</select></label></div></div>`).join('')}
          <h3 class="ed-sec">Tipo</h3>
          ${ehV ? `<div class="linha"><span>Posição</span>${seg('rec', [['false', 'Rente à caixa'], ['true', 'Recuada']], {rec:String(W.rec)}, 'data-grec')}</div>` : `<div class="linha"><span>Tipo</span>${seg('tp', [['fixa', 'Divisória (rente)'], ['prat', 'Prateleira (recuada)']], {tp:W.tp}, 'data-gtp')}</div>`}
          <div class="linha"><span>Espessura</span>${seg('dup', [['false', 'Simples'], ['true', 'Dupla']], {dup:String(W.dup)}, 'data-gdup')}</div>
        </div>
      </div>
      <div class="ed-pe"><button class="btn sec" id="edgCanc">Cancelar</button><button class="btn ed-ok" id="edgOk">Concluir</button></div></div>`;
    f.querySelector('.ad-x').addEventListener('click', fechar);
    f.querySelector('#edgCanc').addEventListener('click', fechar);
    f.querySelectorAll('[data-vi]').forEach(inp => {
      inp.addEventListener('change', () => {
        const i = +inp.dataset.vi, [mn, mx] = faixa(geo(), i), v = parseInt(inp.value.replace(/\D/g, ''), 10);
        if (isNaN(v)) { desenhar(); return; }
        liberar(i); const [mn2, mx2] = faixa(geo(), i);
        W.s[i] = clamp(v, mn2, mx2); desenhar();
        setTimeout(() => f.querySelector(`[data-vi="${Math.min(i + 1, n - 1)}"]`)?.focus(), 0);
      });
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') inp.blur(); });
    });
    f.querySelectorAll('[data-trava]').forEach(b => b.addEventListener('click', () => {
      const i = +b.dataset.trava;
      if (W.s[i] > 0) W.s[i] = null; else { const v = Math.round(medida(geo(), i)); liberar(i); W.s[i] = v; }
      desenhar();
    }));
    f.querySelectorAll('[data-fix]').forEach(sel => sel.addEventListener('change', () => { W.fix[+sel.dataset.fix] = sel.value || null; }));
    f.querySelectorAll('[data-face]').forEach(sel => sel.addEventListener('change', () => { W.face[+sel.dataset.face] = sel.value; desenhar(); }));
    f.querySelectorAll('[data-grec]').forEach(b => b.addEventListener('click', () => { W.rec = b.dataset.v === 'true'; desenhar(); }));
    f.querySelectorAll('[data-gtp]').forEach(b => b.addEventListener('click', () => { W.tp = b.dataset.v; desenhar(); }));
    f.querySelectorAll('[data-gdup]').forEach(b => b.addEventListener('click', () => { W.dup = b.dataset.v === 'true'; desenhar(); }));
    // arrastar a divisória
    const svg = f.querySelector('.ed-svg');
    f.querySelectorAll('[data-alca]').forEach(h => h.addEventListener('pointerdown', e => {
      e.preventDefault(); h.setPointerCapture(e.pointerId);
      const i = +h.dataset.alca, G0 = geo(), c0 = G0.filhos[i], c1 = G0.filhos[i + 1], soma = medida(G0, i) + medida(G0, i + 1);
      const tinha1 = W.s[i + 1] > 0;
      const mover = ev => {
        const pt = f.querySelector('.ed-svg').createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
        const q = pt.matrixTransform(f.querySelector('.ed-svg').getScreenCTM().inverse());
        let novo = ehV ? q.x - c0.x : (c0.y + c0.h) - Y(q.y);
        novo = clamp(Math.round(novo), MIN, Math.round(soma - MIN));
        if (tinha1) W.s[i + 1] = soma - novo;
        if (!(W.s[i] > 0) && nTrav() >= n - 1 && !tinha1) { const j = W.s.findIndex((v, k) => v > 0 && k !== i); if (j >= 0) W.s[j] = null; }
        W.s[i] = novo;
        if (W.s.every(v => v > 0)) W.s[tinha1 ? i + 1 : n - 1] = null;
        desenhar();
      };
      const soltar = () => { window.removeEventListener('pointermove', mover); window.removeEventListener('pointerup', soltar); };
      window.addEventListener('pointermove', mover); window.addEventListener('pointerup', soltar);
    }));
    f.querySelector('#edgOk').addEventListener('click', () => {
      if (W.s.every(v => v > 0)) W.s[n - 1] = null;
      no.s = W.s.some(v => v > 0) ? W.s.slice() : undefined; if (!no.s) delete no.s;
      no.fix = W.fix.some(Boolean) ? W.fix.slice() : undefined; if (!no.fix) delete no.fix;
      no.face = W.face.some(Boolean) ? W.face.slice() : undefined; if (!no.face) delete no.face;
      if (W.dup) no.dup = true; else delete no.dup;
      if (ehV) { if (W.rec) no.rec = true; else delete no.rec; } else no.tp = W.tp;
      fechar(); edUI.sel = cam + '.0'; renderEditor();
    });
  };
  f.addEventListener('pointerdown', e => { if (e.target === f) fechar(); });
  desenhar();
}
const INT_CATS = [
  ['nenhum', 'Nenhum Módulo', '<svg viewBox="0 0 120 90"><circle cx="60" cy="45" r="30" fill="none" stroke="#AEB7E8" stroke-width="7"/><path d="M39 24l42 42" stroke="#AEB7E8" stroke-width="7"/></svg>'],
  ['gaveteiro', 'Gaveteiro', '<svg viewBox="0 0 120 90"><g fill="#fff" stroke="#4a5258" stroke-width="1.4"><path d="M38 14l34-6 14 6-34 7z"/><path d="M38 14v62l14 6V21z"/><path d="M52 21l34-7v62l-34 6z"/><path d="M52 40l34-7M52 59l34-7" fill="none"/><path d="M38 33l14 7M38 52l14 7" fill="none"/></g></svg>'],
  ['forno', 'Forno Embutido', '<svg viewBox="0 0 120 90"><path d="M30 14l52-6 10 8v64l-52 6-10-8z" fill="#EDEBE6" stroke="#4a5258" stroke-width="1.4"/><path d="M40 22l52-6v64l-52 6z" fill="#3a3f43"/><path d="M46 36l40-4v38l-40 4z" fill="#22262a" stroke="#888"/><circle cx="54" cy="28" r="2" fill="#bbb"/><circle cx="62" cy="27" r="2" fill="#bbb"/><circle cx="70" cy="26" r="2" fill="#bbb"/></svg>'],
  ['micro', 'Prateleira p/ Microondas', '<svg viewBox="0 0 120 90"><path d="M18 62l70 10 16-8-70-10z" fill="#E8E3D6" stroke="#4a5258" stroke-width="1.2"/><path d="M26 30l58 8v26l-58-8z" fill="#9AA1A6" stroke="#4a5258" stroke-width="1.2"/><path d="M84 38l12-6v26l-12 6z" fill="#7d858a" stroke="#4a5258" stroke-width="1.2"/><path d="M26 30l12-6 58 8-12 6z" fill="#b9bfc3" stroke="#4a5258" stroke-width="1.2"/><path d="M32 36l40 5v16l-40-5z" fill="#c9cfd2"/></svg>'],
  ['cabideiro', 'Cabideiros', '<svg viewBox="0 0 120 90"><path d="M24 26l66 32" stroke="#9aa1a6" stroke-width="14" stroke-linecap="round"/><path d="M24 26l66 32" stroke="#e3e6e8" stroke-width="5" stroke-linecap="round"/><ellipse cx="91" cy="58" rx="5" ry="8" fill="#2a2e31"/></svg>'],
  ['gavInt', 'Gaveteiro Interno', '<svg viewBox="0 0 120 90"><g fill="#fff" stroke="#4a5258" stroke-width="1.4"><path d="M40 14l34-6 14 6-34 7z"/><path d="M40 14v62l14 6V21z"/><path d="M54 21l34-7v62l-34 6z"/><path d="M54 40l34-7M54 59l34-7" fill="none"/></g><path d="M88 14v62" stroke="#C6E65A" stroke-width="4"/><path d="M42 20v54" stroke="#C6E65A" stroke-width="3"/></svg>'],
  ['sapateira', 'Sapateira', '<svg viewBox="0 0 120 90"><g fill="#fff" stroke="#4a5258" stroke-width="1.4"><path d="M24 26l44-10 30 10-44 10z"/><path d="M24 26v8l30 10v-8zM54 36l44-10v8l-44 10z"/><path d="M24 46l44-10 30 10-44 10z"/><path d="M24 46v8l30 10v-8zM54 56l44-10v8l-44 10z"/><path d="M24 66l44-10 30 10-44 10z"/><path d="M24 66v6l30 10v-6zM54 76l44-10v6l-44 10z"/></g></svg>'],
  ['tempero', 'Porta Temperos', '<svg viewBox="0 0 120 90"><g fill="#fff" stroke="#4a5258" stroke-width="1.4"><path d="M44 18l14-4v62l-14 4z"/><path d="M58 14l22-6v62l-22 6z"/><path d="M44 34l14-4M44 54l14-4M44 74l14-4" fill="none"/><path d="M80 8l6 3v62l-6-3z"/></g></svg>'],
];
const POR_ESTILOS = [['mdf', 'MDF Padrão', 'de MDF'], ['aluminio', 'Alumínio / Vidro', 'de Alumínio / Vidro'], ['provencal', 'Provençal', 'Provençal'], ['provencalUsinado', 'Provençal USINADA', 'Provençal Usinada'],
  ['ripaUsinada', 'Ripa USINADA', 'de Ripa Usinada'], ['ripaLarga', 'Ripa LARGA', 'de Ripa Larga'], ['veneziana', 'Veneziana', 'Veneziana'], ['palha', 'Palha', 'de Palha']];
const POR_OPCOES = {
  mdf:[['nenhuma'], ['giro'], ['bascula'], ['correr', 'simples'], ['correr', 'sobreposta'], ['correr', 'suspensa']],
  aluminio:[['giro'], ['bascula'], ['correr', 'simples'], ['correr', 'suspensa'], ['correr', 'sobreposta']],
  provencal:[['giro'], ['bascula']], provencalUsinado:[['giro'], ['bascula']],
  ripaUsinada:[['giro'], ['bascula'], ['correr', 'simples']], ripaLarga:[['giro'], ['bascula'], ['correr', 'simples']],
  veneziana:[['giro'], ['bascula']], palha:[['giro'], ['bascula']],
};
function nomePortaOp(cat, est, cr) {
  const e = POR_ESTILOS.find(x => x[0] === est)[2];
  if (cat === 'nenhuma') return 'SEM Porta';
  if (cat === 'giro') return `Portas de GIRO ${e}`;
  if (cat === 'bascula') return `Portas BÁSCULA ${e}`;
  return `Portas de CORRER ${({simples:'Simples ', sobreposta:'Sobreposta ', suspensa:'Suspensa '})[cr] || ''}${e}`.replace('Simples de Ripa', 'de Ripa');
}
function svgPortaOp(cat, est, cr) {
  const fio = '#4a5258';
  // painel em perspectiva: vertical (giro/correr) ou deitado (báscula)
  const P = cat === 'bascula' ? [[28, 34], [96, 20], [96, 58], [30, 72]] : cat === 'correr' ? [[58, 14], [92, 8], [92, 64], [58, 72]] : [[42, 14], [82, 6], [82, 66], [42, 76]];
  const poly = P.map(p => p.join(',')).join(' ');
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const pt = (u, v) => { const top = lerp(P[0], P[1], u), bot = lerp(P[3], P[2], u); return lerp(top, bot, v); };
  const quad = (u0, v0, u1, v1) => [pt(u0, v0), pt(u1, v0), pt(u1, v1), pt(u0, v1)].map(p => p.map(n => n.toFixed(1)).join(',')).join(' ');
  let det = '', fill = '#fff';
  if (est === 'aluminio') { fill = '#d9dcde'; det = `<polygon points="${quad(0.08, 0.06, 0.92, 0.94)}" fill="url(#gv)" stroke="#9aa1a6"/>`; }
  if (est === 'provencal') det = `<polygon points="${quad(0.16, 0.1, 0.84, 0.9)}" fill="#f3f4f2" stroke="${fio}" stroke-width=".8"/>`;
  if (est === 'provencalUsinado') det = `<polygon points="${quad(0.2, 0.13, 0.8, 0.87)}" fill="none" stroke="${fio}" stroke-width="1" stroke-linejoin="round"/>`;
  if (est === 'ripaUsinada' || est === 'ripaLarga') { const k = est === 'ripaLarga' ? 5 : 14; for (let i = 1; i < k; i++) { const a = pt(i / k, 0), b = pt(i / k, 1); det += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${fio}" stroke-width="${est === 'ripaLarga' ? .9 : .6}"/>`; } }
  if (est === 'veneziana') { const k = cat === 'bascula' ? 12 : 6; for (let i = 1; i < k; i++) { const a = pt(i / k, 0.15), b = pt(i / k, 0.85); det += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${fio}" stroke-width="1.1"/>`; } }
  if (est === 'palha') det = `<polygon points="${quad(0.16, 0.12, 0.84, 0.88)}" fill="url(#pa)" stroke="${fio}" stroke-width=".7"/>`;
  let extra = '';
  if (cat === 'giro') extra = `<path d="M40 22l-2 1M40 64l-2 1" stroke="${fio}" stroke-width="2.4" stroke-linecap="round"/>`;
  if (cat === 'bascula') extra = `<path d="M28 40l-6 10" stroke="${fio}" stroke-width="2" stroke-linecap="round"/>`;
  if (cat === 'correr') {
    const trilhoCima = cr === 'suspensa' ? `<path d="M22 22L92 8" stroke="${fio}" stroke-width="3"/><path d="M60 13l32-6" stroke="#bbb" stroke-width="5"/>` : cr === 'sobreposta' ? `<path d="M20 24L94 10" stroke="#cfd2d4" stroke-width="5"/>` : `<path d="M20 24L94 10" stroke="${fio}" stroke-width="1.2"/>`;
    const trilhoBaixo = cr === 'suspensa' ? `<path d="M60 76l32-8" stroke="#ddd" stroke-width="4"/>` : `<path d="M22 84L92 68" stroke="${cr === 'sobreposta' ? '#9aa1a6' : fio}" stroke-width="${cr === 'sobreposta' ? 3 : 1.2}"/>`;
    extra = trilhoCima + trilhoBaixo;
  }
  const nenhuma = cat === 'nenhuma' ? `<circle cx="62" cy="40" r="16" fill="none" stroke="#AEB7E8" stroke-width="4.5"/><path d="M51 29l22 22" stroke="#AEB7E8" stroke-width="4.5"/>` : '';
  const pux = cat === 'nenhuma' || est === 'aluminio' ? '' : cat === 'bascula' ? (() => { const a = pt(0.4, 0.86), b = pt(0.6, 0.86); return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${fio}" stroke-width="1.6"/>`; })() : est === 'mdf' && cat === 'giro' ? (() => { const a = pt(0.62, 0.04), b = pt(0.86, 0.04); return `<line x1="${a[0]}" y1="${a[1] + 2}" x2="${b[0]}" y2="${b[1] + 2}" stroke="${fio}" stroke-width="1.4"/>`; })() : '';
  return `<svg viewBox="0 0 120 90" aria-hidden="true"><defs><linearGradient id="gv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f7f8"/><stop offset=".6" stop-color="#dfe6ea"/><stop offset="1" stop-color="#fafcfd"/></linearGradient>
    <pattern id="pa" width="3" height="3" patternUnits="userSpaceOnUse"><rect width="3" height="3" fill="#E8D7AA"/><path d="M0 0l3 3M3 0L0 3" stroke="#C9B27A" stroke-width=".5"/></pattern></defs>
    ${extra}<polygon points="${poly}" fill="${fill}" stroke="${fio}" stroke-width="1.2" stroke-linejoin="round"/>${det}${pux}${nenhuma}</svg>`;
}
function abrirPortasVao(m, cam) {
  document.querySelector('.int-fundo')?.remove();
  const atual = ((m.div ? noDiv(m.div, cam) : noDiv(arvoreDiv(m), cam)) || {}).porta;
  const E = {cat:atual ? atual.cat : null, est:atual ? atual.est : null, cr:atual ? atual.cr || 'simples' : 'simples', var:atual ? atual.var || 'externo' : 'externo', n:atual ? atual.n : 1, lado:atual ? atual.lado || 'esq' : 'esq', fechados:new Set()};
  const f = document.createElement('div'); f.className = 'int-fundo';
  const sair = () => { f.remove(); document.removeEventListener('keydown', esc1); edUI.sel = null; renderEditor(); };
  const esc1 = e => { if (e.key === 'Escape') sair(); };
  document.addEventListener('keydown', esc1);
  const aplicar = () => {
    if (!m.div) { m.div = JSON.parse(JSON.stringify(arvoreDiv(m))); m.vaos = 1; m.prat = 0; }
    const no = noDiv(m.div, cam) || (cam === 'r' ? m.div : null); if (!no) return;
    let msg = '';
    if (E.cat === 'nenhuma') { delete no.porta; msg = 'Vão sem porta'; }
    else {
      no.porta = {cat:E.cat, est:E.est, var:E.est === 'aluminio' ? 'externo' : E.var, n:E.n, ...(E.cat === 'correr' ? {cr:E.cr} : {}), ...(E.cat === 'giro' && E.n === 1 ? {lado:E.lado} : {})};
      msg = `${nomePortaOp(E.cat, E.est, E.cr)} no vão`;
      if (m.portas > 0) { m.portas = 0; m.gavInt = 0; msg += '. As portas do módulo todo foram trocadas pelas portas por vão'; }
    }
    if (!m.div.o && !m.div.int && !m.div.porta) delete m.div;
    f.remove(); document.removeEventListener('keydown', esc1); edUI.sel = null; renderEditor(); toast(msg);
  };
  const ehSel = (cat, est, cr) => E.cat === cat && (cat === 'nenhuma' || (E.est === est && (cat !== 'correr' || E.cr === cr)));
  const tela1 = () => {
    const rol = f.querySelector('.por-lista')?.scrollTop || 0;
    f.innerHTML = `<aside class="int-gav" role="dialog" aria-modal="true" aria-labelledby="porTit"><h2 id="porTit">Qual o TIPO?</h2>
      <div class="por-lista">${POR_ESTILOS.map(([k, n]) => { const ab = !E.fechados.has(k);
        return `<section class="por-sec"><button class="por-cab" data-pe="${k}" aria-expanded="${ab}"><span>${n}</span><span class="por-car">${ab ? '▼' : '▶'}</span></button>
          ${ab ? `<div class="int-grade por-grade">${POR_OPCOES[k].map(([cat, cr]) => `<button class="int-card" data-pk="${cat}|${k}|${cr || ''}" aria-pressed="${ehSel(cat, k, cr)}"><span class="int-ic">${svgPortaOp(cat, k, cr)}</span><span>${nomePortaOp(cat, k, cr)}</span></button>`).join('')}</div>` : ''}</section>`; }).join('')}</div>
      <div class="int-pe por-pe"><button class="btn sec" id="porVolta">VOLTAR</button><button class="btn por-cont" id="porCont" ${E.cat ? '' : 'disabled'}>CONTINUAR</button></div></aside>`;
    f.querySelector('.por-lista').scrollTop = rol;
    f.querySelector('#porVolta').addEventListener('click', sair);
    f.querySelector('#porCont').addEventListener('click', () => { if (!E.cat) return; if (E.cat === 'nenhuma') aplicar(); else tela2(); });
    f.querySelectorAll('[data-pe]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.pe; E.fechados.has(k) ? E.fechados.delete(k) : E.fechados.add(k); tela1(); }));
    f.querySelectorAll('[data-pk]').forEach(b => b.addEventListener('click', () => {
      const [cat, est, cr] = b.dataset.pk.split('|');
      E.cat = cat; E.est = cat === 'nenhuma' ? null : est; if (cr) E.cr = cr;
      if (cat === 'correr' && E.n < 2) E.n = 2;
      if (cat === 'bascula' && E.n > 2) E.n = 1;
      tela1();
    }));
    f.querySelectorAll('[data-pk]').forEach(b => b.addEventListener('dblclick', () => { if (E.cat === 'nenhuma') aplicar(); else tela2(); }));
  };
  const tela2 = () => {
    const qtds = E.cat === 'correr' ? [2, 3, 4] : E.cat === 'bascula' ? [1, 2] : [1, 2, 3, 4];
    if (!qtds.includes(E.n)) E.n = qtds[0];
    const vars = [['externo', 'Com puxador'], ['cava', 'Puxador cava/perfil'], ['toque', 'Sem puxador (fecho toque)']];
    f.innerHTML = `<aside class="int-gav" role="dialog" aria-modal="true" aria-labelledby="porTit"><h2 id="porTit">${nomePortaOp(E.cat, E.est, E.cr)}</h2>
      <div class="por-lista"><div class="por-prev">${svgPortaOp(E.cat, E.est, E.cr)}</div>
        <div class="por-op"><span>${E.cat === 'bascula' ? 'Portas (uma sobre a outra)' : 'Quantidade de portas'}</span><div class="ad-qtd por-q">${qtds.map(q => `<button data-pn="${q}" aria-pressed="${E.n === q}">${q}</button>`).join('')}</div></div>
        ${E.cat === 'giro' && E.n === 1 ? `<div class="por-op"><span>Abre para</span><div class="seg"><button data-pl="esq" aria-pressed="${E.lado === 'esq'}">Esquerda</button><button data-pl="dir" aria-pressed="${E.lado === 'dir'}">Direita</button></div></div>` : ''}
        ${E.est !== 'aluminio' ? `<div class="por-op"><span>Puxador</span><div class="seg">${vars.map(([v, r]) => `<button data-pv="${v}" aria-pressed="${E.var === v}">${r}</button>`).join('')}</div></div>` : '<p class="muted small">Perfil de alumínio com vidro: comprado pronto, fora do plano de corte. O app mostra a medida no resumo.</p>'}
        ${E.cat === 'correr' ? `<p class="muted small">${({simples:'Simples: portas entre as laterais, com trilho em cima e embaixo, dentro do vão.', sobreposta:'Sobreposta: portas por fora da caixa, cobrindo as laterais, com trilho aparente.', suspensa:'Suspensa: portas penduradas no trilho de cima, por fora da caixa.'})[E.cr]}</p>` : ''}
      </div>
      <div class="int-pe por-pe"><button class="btn sec" id="porVolta">VOLTAR</button><button class="btn por-cont" id="porOk">CONCLUIR</button></div></aside>`;
    f.querySelector('#porVolta').addEventListener('click', tela1);
    f.querySelector('#porOk').addEventListener('click', aplicar);
    f.querySelectorAll('[data-pn]').forEach(b => b.addEventListener('click', () => { E.n = +b.dataset.pn; tela2(); }));
    f.querySelectorAll('[data-pl]').forEach(b => b.addEventListener('click', () => { E.lado = b.dataset.pl; tela2(); }));
    f.querySelectorAll('[data-pv]').forEach(b => b.addEventListener('click', () => { E.var = b.dataset.pv; tela2(); }));
  };
  f.addEventListener('click', e => { if (e.target === f) sair(); });
  document.body.appendChild(f); tela1();
  f.querySelector('.int-card')?.focus();
}
function abrirInternos(m, cam) {
  document.querySelector('.int-fundo')?.remove();
  const temPortas = (m.portas || 0) > 0 || portasVaos(m) > 0, chao = m.pos !== 'parede';
  const atual = ((m.div ? noDiv(m.div, cam) : noDiv(arvoreDiv(m), cam)) || {}).int;
  const motivo = k => k === 'gavInt' && !temPortas ? 'Precisa de portas no módulo' : (k === 'sapateira' || k === 'tempero') && !chao ? 'Só em módulos de chão' : '';
  const f = document.createElement('div'); f.className = 'int-fundo';
  const fechar = () => { f.remove(); document.removeEventListener('keydown', esc1); edUI.sel = null; renderEditor(); };
  const esc1 = e => { if (e.key === 'Escape') fechar(); };
  document.addEventListener('keydown', esc1);
  const aplicar = (k, n) => {
    if (!m.div) { m.div = JSON.parse(JSON.stringify(arvoreDiv(m))); m.vaos = 1; m.prat = 0; }
    let no = noDiv(m.div, cam);
    if (!no && cam === 'r') no = m.div;
    if (!no) return;
    if (k === 'nenhum') delete no.int; else no.int = n ? {k, n} : {k};
    if (!m.div.o && !m.div.int && !m.div.porta) delete m.div;
    f.remove(); document.removeEventListener('keydown', esc1); edUI.sel = null; renderEditor();
    toast(k === 'nenhum' ? 'Vão sem módulo interno' : `${INT_CATS.find(c => c[0] === k)[1]} no vão`);
  };
  const tela1 = () => {
    f.innerHTML = `<aside class="int-gav" role="dialog" aria-modal="true" aria-labelledby="intTit"><h2 id="intTit">Qual a CATEGORIA?</h2>
      <div class="int-grade">${INT_CATS.map(([k, n, ic]) => { const mv = motivo(k); return `<button class="int-card" data-ik="${k}" ${mv ? `disabled title="${mv}"` : ''} aria-pressed="${(atual && atual.k === k) || (!atual && k === 'nenhum')}"><span class="int-ic">${ic}</span><span>${n}</span>${mv ? `<small>${mv}</small>` : ''}</button>`; }).join('')}</div>
      <div class="int-pe"><button class="btn sec" id="intFechar">FECHAR</button></div></aside>`;
    f.querySelector('#intFechar').addEventListener('click', fechar);
    f.querySelectorAll('[data-ik]').forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.ik;
      if (['gaveteiro', 'gavInt', 'sapateira'].includes(k)) tela2(k); else aplicar(k);
    }));
  };
  const tela2 = k => {
    const nome = INT_CATS.find(c => c[0] === k)[1];
    f.innerHTML = `<aside class="int-gav" role="dialog" aria-modal="true" aria-labelledby="intTit"><button class="int-volta" id="intVolta">‹ Categorias</button><h2 id="intTit">${nome}</h2>
      <p class="muted small">${k === 'gaveteiro' ? 'Gavetas com frente embutida no vão, divididas por igual na altura.' : k === 'gavInt' ? 'Gavetas sem frente, atrás das portas, com corrediça.' : 'Bandejas baixas para sapatos, com corrediça.'}</p>
      <h3 class="int-h3">Quantidade de ${k === 'sapateira' ? 'bandejas' : 'gavetas'}</h3>
      <div class="ad-qtd">${[1, 2, 3, 4, 5, 6].map(n => `<button data-in="${n}" ${atual && atual.k === k && atual.n === n ? 'aria-pressed="true"' : ''}>${n}</button>`).join('')}</div>
      <div class="int-pe"><button class="btn sec" id="intFechar">FECHAR</button></div></aside>`;
    f.querySelector('#intFechar').addEventListener('click', fechar);
    f.querySelector('#intVolta').addEventListener('click', tela1);
    f.querySelectorAll('[data-in]').forEach(b => b.addEventListener('click', () => aplicar(k, +b.dataset.in)));
    f.querySelector('[data-in]').focus();
  };
  f.addEventListener('click', e => { if (e.target === f) fechar(); });
  document.body.appendChild(f); tela1();
  f.querySelector('.int-card:not(:disabled)')?.focus();
}
function salvarEditor() {
  const m = editTmp;
  if (editModo === 'modelo') {
    const o = {}; CAMPOS_MODELO.forEach(k => { if (m[k] !== undefined) o[k] = m[k]; });
    db.modelos[m.tipo] = o; fecharEditor(); mudouCfg(); toast('Modelo padrão salvo. Vale para os próximos módulos.'); return;
  }
  if (editModo === 'extra') {
    const campos = {}; [...CAMPOS_MODELO, 'cor', 'corFrente'].forEach(k => { if (m[k] !== undefined) campos[k] = m[k]; });
    const reg = {id:editId || uid(), nome:m.nome, base:m.tipo, campos};
    const i = db.modelosExtra.findIndex(x => x.id === reg.id);
    if (i >= 0) db.modelosExtra[i] = reg; else db.modelosExtra.push(reg);
    fecharEditor(); mudouCfg(); toast('Modelo adicional salvo'); return;
  }
  const a = ambAtual();
  if (editId) { const i = a.modulos.findIndex(x => x.id === editId); a.modulos[i] = m; }
  else a.modulos.push(m);
  fecharEditor(); mudou(); toast(editId ? 'Salvo' : 'Adicionado ao ambiente');
  if (typeof amb3dAberto === 'function' && amb3dAberto()) montarAmb3D();
}
function lerCampos(s) { s.querySelectorAll('[data-e]').forEach(i => i.dispatchEvent(new Event('change'))); }

/* ---------- aba Peças ---------- */
function fitaTxt(f) {
  if (!f || (!f.c && !f.l)) return '—';
  return [f.c ? f.c + 'C' : '', f.l ? f.l + 'L' : ''].filter(Boolean).join(' ');
}
function renderPecas() {
  const c = calcular();
  const area = c.pecas.filter(p => p.mat.startsWith('MDF')).reduce((s, p) => s + p.q * p.c * p.l, 0) / 1e6;
  const nP = c.pecas.reduce((s, p) => s + p.q, 0);
  const metros = Object.values(c.fita).reduce((a, b) => a + b, 0);
  const porMat = {};
  c.pecas.forEach(p => (porMat[p.mat] ??= []).push(p));
  const variosAmb = projAtual().ambientes.length > 1;
  $('#tab-pecas').innerHTML = `
    <div class="resumo">
      <div><b>${nP}</b><span>peças</span></div>
      <div><b>${fmtN(area, 2)} m²</b><span>de MDF em peças</span></div>
      <div><b>${fmtN(metros, 1)} m</b><span>de fita de borda</span></div>
    </div>
    ${Object.entries(porMat).map(([mat, ps]) => `
      <h3>${esc(mat)}</h3>
      <div class="tab-wrap"><table>
        <thead><tr><th>Peça</th><th>Módulo</th>${variosAmb ? '<th>Ambiente</th>' : ''}<th class="n">Compr.</th><th class="n">Larg.</th><th class="n">Qtd</th><th>Fita</th></tr></thead>
        <tbody>${ps.map(p => `<tr><td>${esc(p.nome)}</td><td class="muted">${esc(p.mod)}</td>${variosAmb ? `<td class="muted">${esc(p.amb)}</td>` : ''}<td class="n"><span class="mm">${p.c}</span></td><td class="n"><span class="mm">${p.l}</span></td><td class="n">${p.q}</td><td>${fitaTxt(p.fita)}</td></tr>`).join('')}</tbody>
      </table></div>`).join('') || '<div class="vazio">Adicione módulos para gerar a lista de peças.</div>'}
    <p class="muted small">Fita: C indica quantos lados do comprimento levam fita; L, quantos lados da largura.</p>
    <h3>Ferragens</h3>
    <div class="tab-wrap"><table><tbody>
      <tr><td>Dobradiças com amortecedor</td><td class="n">${c.ferr.dob}</td></tr>
      <tr><td>Corrediças telescópicas (pares)</td><td class="n">${c.ferr.corr}</td></tr>
      <tr><td>Puxadores</td><td class="n">${c.ferr.pux}</td></tr>
    </tbody></table></div>
    <div class="acoes so-dl">
      <button class="btn" id="btnEtq">${IC.etiqueta} Gerar etiquetas (PDF)</button>
      <button class="btn sec" id="btnCSV">Baixar lista de peças (CSV)</button>
    </div>`;
  $('#btnEtq').addEventListener('click', () => gerarEtiquetas());
  $('#btnCSV').addEventListener('click', () => {
    const linhas = [['Material', 'Ambiente', 'Modulo', 'Peca', 'Comprimento', 'Largura', 'Quantidade', 'Fita C', 'Fita L', 'Cor fita']];
    c.pecas.forEach(p => linhas.push([p.mat, p.amb, p.mod, p.nome, p.c, p.l, p.q, p.fita?.c || 0, p.fita?.l || 0, p.fita?.cor || '']));
    const csv = '\ufeff' + linhas.map(l => l.map(v => `"${String(v).replace(/"/g, '""')}"`).join(';')).join('\r\n');
    baixar(`Pecas ${ascii(projAtual().nome)}.csv`, csv);
  });
}

/* ---------- aba Corte ---------- */
function svgChapa(ch, g, cfg) {
  const W = cfg.chapaC, H = cfg.chapaL, rf = refilos(cfg), rE = rf.esq, rS = rf.sup;
  const base = CORES[g.cor]?.hex || '#D8CBB4';
  const pcs = ch.pecas.map(p => {
    const x = rE + p.x, y = rS + p.y, menor = Math.min(p.w, p.h);
    const fs = clamp(menor / 5, 26, 70);
    const vert = p.h > p.w * 1.6 && p.w < 260;
    const cx = x + p.w / 2, cy = y + p.h / 2;
    const claro = lum(base) > 0.45;
    const txt = menor >= 90 ? `<text x="${cx}" y="${cy}" font-size="${fs}" text-anchor="middle" dominant-baseline="middle" ${vert ? `transform="rotate(-90 ${cx} ${cy})"` : ''} fill="${claro ? '#1E272D' : '#FFFFFF'}" font-family="Barlow Condensed, sans-serif" font-weight="600">${p._n != null ? `${String(p._n).padStart(2, '0')} · ` : ''}${esc(p.nome)} ${p.cF}×${p.lF}</text>` : '';
    return `<rect x="${x}" y="${y}" width="${p.w}" height="${p.h}" fill="${base}" fill-opacity=".85" stroke="#1E272D" stroke-width="3"/>${txt}`;
  }).join('');
  return `<svg viewBox="-4 -4 ${W + 8} ${H + 8}" role="img" aria-label="Plano de corte da chapa">
    <defs><pattern id="hach" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0v40" stroke="var(--line)" stroke-width="6"/></pattern></defs>
    <rect x="0" y="0" width="${W}" height="${H}" fill="var(--surface2)" stroke="var(--muted)" stroke-width="4"/>
    <rect x="${rE}" y="${rS}" width="${W - rE - rf.dir}" height="${H - rS - rf.inf}" fill="url(#hach)"/>
    ${pcs}</svg>`;
}
function lum(hex) {
  const n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function renderCorte() {
  const c = calcular(), cfg = db.cfg; numerarPlano(c.grupos);
  const compra = c.grupos.map(g => { const e = db.estoque[g.mat] || 0, n = g.chapas.length; return {mat:g.mat, n, e, comprar:Math.max(0, n - e), usa:Math.min(n, e)}; });
  const totalComprar = compra.reduce((s, x) => s + x.comprar, 0);
  $('#tab-corte').innerHTML = `
    <h3 style="margin-top:0">Lista de compra</h3>
    <div class="tab-wrap"><table>
      <thead><tr><th>Material</th><th class="n">Precisa</th><th class="n">Em estoque</th><th class="n">Comprar</th></tr></thead>
      <tbody>${compra.map(x => `<tr><td>${esc(x.mat)}</td><td class="n">${x.n}</td><td class="n">${x.e}</td><td class="n"><b>${x.comprar}</b></td></tr>`).join('') || '<tr><td colspan="4" class="muted">Sem peças ainda.</td></tr>'}</tbody>
    </table></div>
    <div class="acoes">
      ${compra.some(x => x.usa > 0) ? '<button class="btn sec" id="btnBaixaEst">Dar baixa no estoque</button>' : ''}
      <button class="btn so-dl" id="btnEtqCorte">${IC.etiqueta} Gerar etiquetas (PDF)</button>
    </div>
    ${totalComprar === 0 && compra.length ? '<div class="ok">Tudo o que o projeto precisa já está no estoque.</div>' : ''}
    <p class="muted small">Chapa de ${cfg.chapaC} × ${cfg.chapaL} mm, serra ou fresa de ${cfg.kerf} mm, ${(() => { const rf = refilos(cfg); return cfg.refiloOperador === 'nenhum' ? 'sem refilo' : `refilo de ${fmtN(rf.sup)}, ${fmtN(rf.inf)}, ${fmtN(rf.esq)} e ${fmtN(rf.dir)} mm (superior, inferior, esquerdo e direito)`; })()}. Padrões madeirados não giram, para manter o veio no comprimento.${cfg.descontoFita === 'descontar' ? ` As peças são cortadas descontando ${fmtN(cfg.espFita, 1)} mm de fita.` : ''}</p>
    ${c.grupos.map(g => {
      const media = g.chapas.length ? g.chapas.reduce((s, ch) => s + ch.uso, 0) / g.chapas.length : 0;
      return `<div class="grupo-corte">
        <h3>${esc(g.mat)}</h3>
        <div class="muted small">${plural(g.chapas.length, 'chapa')}, ${g.modo === 'cnc' ? 'corte CNC' : 'seccionadora'}, aproveitamento médio de ${fmtN(media * 100)}%${g.girar ? '' : ', sem girar peças'}</div>
        ${g.chapas.map((ch, i) => `<div class="chapa"><header><b>Chapa ${i + 1} de ${g.chapas.length}</b><span>${plural(ch.pecas.length, 'peça')}, ${fmtN(ch.uso * 100)}% usado</span></header>${svgChapa(ch, g, cfg)}</div>`).join('')}
      </div>`;
    }).join('') || '<div class="vazio" style="margin-top:12px">Adicione módulos para gerar o plano de corte.</div>'}
    ${c.avisos.filter(a => a.includes('não cabe')).map(a => `<div class="aviso">${esc(a)}</div>`).join('')}
    <div class="acoes so-dl"><button class="btn sec" id="btnDXF">Baixar DXF das chapas + legenda (ZIP)</button><button class="btn sec" id="btnPdfCorte">Plano de corte (PDF)</button><button class="btn sec" id="btnManProj">Manual de montagem completo (PDF)</button></div>
    <p class="muted small">O ZIP traz um DXF por chapa, com o contorno da chapa e de cada peça em camadas separadas e um número no centro de cada peça, mais o PDF da legenda dizendo o que é cada número (peça, módulo, material, chapa e medida).</p>`;
  $('#btnEtqCorte').addEventListener('click', () => gerarEtiquetas());
  $('#btnBaixaEst')?.addEventListener('click', () => {
    const antes = JSON.parse(JSON.stringify(db.estoque));
    compra.forEach(x => { if (x.usa > 0) { db.estoque[x.mat] = x.e - x.usa; if (db.estoque[x.mat] <= 0) delete db.estoque[x.mat]; } });
    salvar(); renderCorte();
    toast(`${plural(compra.reduce((s, x) => s + x.usa, 0), 'chapa')} baixada(s) do estoque`, () => { db.estoque = antes; salvar(); renderCorte(); });
  });
  $('#btnManProj')?.addEventListener('click', () => { toast('Gerando o manual…'); setTimeout(() => { const pdf = pdfManualProjeto(); if (!pdf) { toast('Adicione módulos antes de gerar o manual.'); return; } baixar(`Manual de montagem ${ascii(projAtual().nome)}.pdf`, pdf); }, 30); });
  $('#btnPdfCorte')?.addEventListener('click', () => { if (!c.grupos.some(g => g.chapas.length)) { toast('Nada para exportar ainda'); return; } const pdf = pdfPlanoCorte(projAtual().nome, c.grupos, cfg); if (!pdf) { toast('O gerador de PDF não carregou.'); return; } baixar(`Plano de corte ${ascii(projAtual().nome)}.pdf`, pdf); renderCorte(); });
  $('#btnDXF').addEventListener('click', () => {
    if (!c.grupos.some(g => g.chapas.length)) { toast('Nada para exportar ainda'); return; }
    const files = arquivosCNC(c.grupos, '', projAtual().nome, cfg);
    baixar(`CNC ${ascii(projAtual().nome)}.zip`, zipStore(files)); renderCorte();
  });
}
function furosPeca(p, cfg) {
  // furos em coordenadas locais da peça cortada: u ao longo do comprimento (c), v ao longo da largura (l)
  if (p.semFuro) return [];
  if (p.parafusos && p.parafusos.length) return p.parafusos.filter(h => h.u > 0 && h.u < p.c && h.v > 0 && h.v < p.l).map(h => ({u:h.u, v:h.v, r:(cfg.diamPrefuro || 4) / 2, ly:`PREFURO_PARAFUSO_${String(cfg.diamPrefuro || 4).replace('.', '_')}MM`}));
  if (p.cavilhas) return p.cavilhas.filter(h => h.u > 0 && h.u < p.c && h.v > 0 && h.v < p.l).map(h => ({u:h.u, v:h.v, r:4, ly:'FURO_8'}));
  const f = [], t = espDe(p.mat) || 18, d = cfg.distFuroBorda;
  const md = cfg.diamMarcacao / 2;
  const off = p.semFuros || {};
  const furoOu = (modo, r, ly, chave) => off[chave] ? null : modo === 'manter' ? {r, ly} : modo === 'marcar' ? {r:md, ly:'MARCACAO'} : null;
  const caneco = furoOu(cfg.furoCaneco, 17.5, 'FURO_35', 'caneco');
  if (p.furo === 'porta' && caneco) {
    const n = p.c <= 900 ? 2 : p.c <= 1600 ? 3 : 4, r0 = cfg.recuoDobradica;
    for (let i = 0; i < n; i++) f.push({u: r0 + (p.c - 2 * r0) * i / (n - 1), v: cfg.distCaneco + 17.5, ...caneco});
  }
  if (p.furo === 'porta' && cfg.distMarcDob > 0 && !off.dobradica) {
    const n = p.c <= 900 ? 2 : p.c <= 1600 ? 3 : 4, r0 = cfg.recuoDobradica, dm = cfg.distMarcDob;
    for (let i = 0; i < n; i++) { const u = r0 + (p.c - 2 * r0) * i / (n - 1); [u - dm, u + dm].forEach(uu => { if (uu > 0 && uu < p.c) f.push({u:uu, v:cfg.distCaneco + 17.5, r:md, ly:'MARCACAO'}); }); }
  }
  if (p.furo === 'lateral') {
    if (cfg.marcDobradica === 'manter' && !off.dobradica && p.marcDob) p.marcDob.forEach(u => [u - 16, u + 16].forEach(uu => { if (uu > 0 && uu < p.c) f.push({u:uu, v:37, r:md, ly:'MARCACAO'}); }));
    if (cfg.marcCorredica === 'manter' && !off.corredica && p.marcCorr) p.marcCorr.forEach(u => [37, Math.max(69, (p.corrLen || 350) - 30)].forEach(v => { if (u > 0 && u < p.c && v < p.l) f.push({u, v, r:md, ly:'MARCACAO'}); }));
  }
  const escF = furoOu(cfg.furoEscareado, 2.5, 'FURO_5_ESCAREADO', 'escareado');
  if (p.furo === 'gavCF' && escF) [40, p.c - 40].forEach(u => [20, p.l - 20].forEach(v => { if (v > 0) f.push({u, v, ...escF}); }));
  const cav = furoOu(cfg.cavilhaGaveta, 4, 'FURO_8', 'cavilha');
  if (p.furo === 'gavLat' && cav) [7.5, p.c - 7.5].forEach(u => [p.l / 3, 2 * p.l / 3].forEach(v => f.push({u, v, ...cav})));
  if (p.furo === 'lateral' && (p.pinos ?? cfg.furoPinos)) for (let u = 96; u <= p.c - 96; u += 32) { f.push({u, v:d, r:2.5, ly:'FURO_5'}); f.push({u, v:p.l - d, r:2.5, ly:'FURO_5'}); }
  if (cfg.furoUniao && p.mx !== 'nenhum' && (p.furo === 'lateral' || p.furo === 'base')) {
    const mx = p.mx || cfg.tipoMinifix, faceLateral = cfg.montagem === 'baseEntre';
    const pontas = [t / 2, p.c - t / 2], bordas = [d, p.l - d];
    const furoFace = mx === 'confirmat' ? {r:2.5, ly:'FURO_5'} : {r:4, ly:'FURO_8'};
    // a peça que recebe a outra pela face leva o furo do pino, cavilha ou parafuso
    if ((p.furo === 'lateral' && faceLateral) || (p.furo === 'base' && !faceLateral)) pontas.forEach(u => bordas.forEach(v => f.push({u, v, ...furoFace})));
    // minifix tradicional: tambor de Ø15 na face da peça que encosta pelo topo
    if (mx === 'tambor15' && ((p.furo === 'base' && faceLateral) || (p.furo === 'lateral' && !faceLateral))) [34, p.c - 34].forEach(u => bordas.forEach(v => f.push({u, v, r:7.5, ly:'FURO_15'})));
  }
  return f;
}
function rasgosPeca(p, cfg) {
  // rasgos em coordenadas locais (u ao longo do comprimento, v ao longo da largura; v = 0 na borda da frente ou de baixo)
  const ef = p.efR ?? cfg.espFundo, r = [];
  if (['lat', 'base', 'topo'].includes(p.rasgo)) {
    const w = ef + cfg.vaoRasgoMovel, rec = {lat:cfg.recuoRasgoLat, base:cfg.recuoRasgoBase, topo:cfg.recuoRasgoTopo}[p.rasgo];
    r.push(p.rebaixo ? {u0:0, v0:p.l - w, u1:p.c, v1:p.l} : {u0:0, v0:p.l - rec - w, u1:p.c, v1:p.l - rec});
  }
  if (p.rebaixoGav && (p.rasgo === 'gavLat' || p.rasgo === 'gavCF')) { r.push({u0:0, v0:0, u1:p.c, v1:ef + cfg.vaoRasgoGaveta}); return r; }
  if (p.rasgo === 'gavLat') r.push({u0:0, v0:cfg.alturaRasgoGaveta, u1:p.c, v1:cfg.alturaRasgoGaveta + ef + cfg.vaoRasgoGaveta});
  if (p.rasgo === 'gavCF') { const v0 = cfg.alturaRasgoGaveta - cfg.denteGaveta; if (v0 >= 0) r.push({u0:0, v0, u1:p.c, v1:v0 + ef + cfg.vaoRasgoGaveta}); }
  if (p.usin) p.usin.forEach(g => r.push(g));
  if (p.frisos) {
    const fw = 4, F = p.frisos;
    (F.u || []).forEach(x => r.push({u0:Math.max(0, x - fw / 2), v0:0, u1:Math.min(p.c, x + fw / 2), v1:p.l, ly:'FRISO_PROF_3'}));
    (F.v || []).forEach(y => r.push({u0:0, v0:Math.max(0, y - fw / 2), u1:p.c, v1:Math.min(p.l, y + fw / 2), ly:'FRISO_PROF_3'}));
  }
  return r.filter(x => x.v0 >= 0 && x.v1 <= p.l);
}
function numerarPlano(grupos) {
  let n = 0; const lista = [];
  grupos.forEach(g => g.chapas.forEach((ch, ic) => ch.pecas.forEach(p => { p._n = ++n; lista.push({n, nome:p.nome, mod:p.mod || '', amb:p.amb || '', mat:g.mat, chapa:`${ic + 1}/${g.chapas.length}`, c:p.cF ?? p.c, l:p.lF ?? p.l, fita:p.fita}); })));
  return lista;
}
function fitaTexto(f) { if (!f) return '-'; const lados = []; if (f.c) lados.push(f.c === 2 ? '2 comp.' : '1 comp.'); if (f.l) lados.push(f.l === 2 ? '2 larg.' : '1 larg.'); return lados.join(' + ') || '-'; }
function pdfLegenda(titulo, lista) {
  if (!window.jspdf || !CE.libera('Os PDFs')) return null;
  const {jsPDF} = window.jspdf, doc = new jsPDF({unit:'mm', format:'a4'});
  desenharLegenda(doc, titulo, lista, false);
  return new Uint8Array(doc.output('arraybuffer'));
}
function desenharLegenda(doc, titulo, lista, novaPagina) {
  if (novaPagina) doc.addPage('a4', 'portrait');
  const col = [[12, 'Nº'], [22, 'Peça'], [82, 'Módulo'], [124, 'Material'], [156, 'Chapa'], [170, 'C × L (mm)']];
  let y = 0, pag = 1;
  const cab = () => {
    doc.setFont('helvetica', 'bold'); doc.setFontSize(14); doc.text(`Legenda das peças – ${titulo}`.slice(0, 80), 12, 16);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(110); doc.text(`Corte Exato · ${new Date().toLocaleDateString('pt-BR')} · ${lista.length} peças · página ${pag}`, 12, 22); doc.setTextColor(0);
    doc.setFillColor(242, 184, 7); doc.rect(10, 26, 190, 7, 'F'); doc.setFont('helvetica', 'bold'); doc.setFontSize(9);
    col.forEach(([x, t]) => doc.text(t, x, 31)); doc.setFont('helvetica', 'normal'); y = 38;
  };
  cab();
  lista.forEach((it, i) => {
    if (y > 285) { doc.addPage(); pag++; cab(); }
    if (i % 2) { doc.setFillColor(245, 246, 244); doc.rect(10, y - 4.2, 190, 6, 'F'); }
    doc.setFont('helvetica', 'bold'); doc.text(String(it.n).padStart(2, '0'), 12, y); doc.setFont('helvetica', 'normal');
    const corta = (t, w) => { t = String(t); while (doc.getTextWidth(t) > w && t.length > 3) t = t.slice(0, -2) + '…'; return t; };
    doc.text(corta(it.nome, 58), 22, y); doc.text(corta(it.mod + (it.amb ? ` (${it.amb})` : ''), 40), 82, y); doc.text(corta(it.mat.replace('MDF ', ''), 30), 124, y); doc.text(it.chapa, 156, y); doc.text(`${fmtN(it.c, 1)} × ${fmtN(it.l, 1)}`, 170, y);
    y += 6;
  });
  if (y > 270) { doc.addPage(); y = 20; }
  doc.setFontSize(8.5); doc.setTextColor(110);
  doc.text('O número de cada peça está gravado no centro dela, na camada TEXTO do DXF. Fita de borda conforme a lista de corte do app.', 12, y + 6);
  doc.setTextColor(0);
}
function pdfPlanoCorte(titulo, grupos, cfg) {
  if (!window.jspdf || !CE.libera('Os PDFs')) return null;
  const lista = numerarPlano(grupos), {jsPDF} = window.jspdf, doc = new jsPDF({unit:'mm', format:'a4', orientation:'landscape'});
  const PW = 297, PH = 210, W = cfg.chapaC, H = cfg.chapaL, rf = refilos(cfg);
  const nCh = grupos.reduce((s2, g) => s2 + g.chapas.length, 0), nPc = lista.length;
  const uso = nCh ? grupos.reduce((s2, g) => s2 + g.chapas.reduce((a, ch) => a + ch.uso, 0), 0) / nCh : 0;
  const hex = h => { const n = parseInt(String(h || '#D8CBB4').slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const clarear = (c, k) => c.map(v => Math.round(v + (255 - v) * k));
  // capa
  doc.setFillColor(242, 184, 7); doc.rect(0, 0, PW, 14, 'F');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.text('CORTE EXATO · PLANO DE CORTE', 12, 9.5);
  doc.setFontSize(22); doc.text(String(titulo).slice(0, 60), 12, 34);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(11); doc.setTextColor(90);
  doc.text(`${new Date().toLocaleDateString('pt-BR')} · chapa ${W} × ${H} mm · fresa/serra ${cfg.kerf} mm`, 12, 42); doc.setTextColor(0);
  const kpi = [['Chapas', String(nCh)], ['Peças', String(nPc)], ['Aproveitamento médio', `${fmtN(uso * 100)}%`]];
  kpi.forEach(([r, v], i) => { const x = 12 + i * 70; doc.setFillColor(243, 244, 242); doc.roundedRect(x, 52, 62, 24, 2, 2, 'F'); doc.setFontSize(9); doc.setTextColor(110); doc.text(r, x + 5, 60); doc.setTextColor(0); doc.setFont('helvetica', 'bold'); doc.setFontSize(18); doc.text(v, x + 5, 71); doc.setFont('helvetica', 'normal'); });
  let y = 92; doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.text('Chapas por material', 12, y); doc.setFont('helvetica', 'normal'); doc.setFontSize(10); y += 8;
  grupos.forEach(g => { doc.text(`• ${g.mat}: ${plural(g.chapas.length, 'chapa')}, ${plural(g.itens.length, 'peça')} — ${g.modo === 'cnc' ? 'CNC (nesting)' : 'seccionadora'}`, 14, y); y += 6.5; });
  doc.setFontSize(9); doc.setTextColor(110); doc.text('Cada peça tem um número no desenho das chapas e no DXF. A legenda no fim deste PDF diz o que é cada número.', 12, Math.min(y + 6, 196)); doc.setTextColor(0);
  // uma página por chapa
  grupos.forEach(g => g.chapas.forEach((ch, ic) => {
    doc.addPage('a4', 'landscape');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.text(`${g.mat} — chapa ${ic + 1} de ${g.chapas.length}`, 12, 13);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor(90); doc.text(`${plural(ch.pecas.length, 'peça')} · ${fmtN(ch.uso * 100)}% aproveitado · ${String(titulo).slice(0, 50)}`, 12, 19); doc.setTextColor(0);
    const mx = 12, my = 25, aw = PW - 24, ah = PH - my - 14, k = Math.min(aw / W, ah / H), ox = mx + (aw - W * k) / 2, oy = my;
    doc.setDrawColor(120); doc.setLineWidth(0.4); doc.setFillColor(236, 238, 235); doc.rect(ox, oy, W * k, H * k, 'FD');
    // área útil (sem refilos)
    doc.setDrawColor(190); doc.setLineDashPattern([1, 1], 0); doc.rect(ox + rf.esq * k, oy + rf.sup * k, (W - rf.esq - rf.dir) * k, (H - rf.sup - rf.inf) * k); doc.setLineDashPattern([], 0);
    const cor = clarear(hex(CORES[g.cor]?.hex), 0.55);
    ch.pecas.forEach(pc => {
      const x = ox + (rf.esq + pc.x) * k, yy = oy + (rf.sup + pc.y) * k, w = pc.w * k, h = pc.h * k;
      doc.setFillColor(...cor); doc.setDrawColor(40); doc.setLineWidth(0.3); doc.rect(x, yy, w, h, 'FD');
      const num = String(pc._n ?? '').padStart(2, '0'), menor = Math.min(w, h);
      const fs = Math.max(5, Math.min(16, menor * 0.9 * 2.83 * 0.55));
      doc.setFont('helvetica', 'bold'); doc.setFontSize(fs); doc.text(num, x + w / 2, yy + h / 2 + (menor > 13 ? -0.6 : 0.3), {align:'center', baseline:'middle'});
      if (menor > 13 && w > 22) { doc.setFont('helvetica', 'normal'); doc.setFontSize(Math.max(4.5, Math.min(7, fs * 0.45))); const vert = h > w * 1.6; doc.text(`${fmtN(pc.cF ?? pc.c, 1)} × ${fmtN(pc.lF ?? pc.l, 1)}`, x + w / 2, yy + h / 2 + fs * 0.32, {align:'center', baseline:'top', angle:vert ? 0 : 0}); }
    });
    // cotas da chapa
    doc.setFontSize(8); doc.setTextColor(90); doc.text(`${W} mm`, ox + W * k / 2, oy + H * k + 5, {align:'center'}); doc.text(`${H} mm`, ox - 3, oy + H * k / 2, {angle:90, align:'center'}); doc.setTextColor(0);
  }));
  desenharLegenda(doc, titulo, lista, true);
  return new Uint8Array(doc.output('arraybuffer'));
}
function arquivosCNC(grupos, prefixo, titulo, cfg) {
  const lista = numerarPlano(grupos), enc = new TextEncoder(), files = [];
  grupos.forEach(g => g.chapas.forEach((ch, i) => files.push({name:`${prefixo}${ascii(g.mat).replace(/\s+/g, '_')}_chapa${i + 1}.dxf`, data:enc.encode(dxfChapa(ch, cfg))})));
  const pdf = pdfLegenda(titulo, lista);
  if (pdf) files.push({name:`${prefixo}LEGENDA_das_pecas.pdf`, data:pdf});
  const plano = pdfPlanoCorte(titulo, grupos, cfg);
  if (plano) files.push({name:`${prefixo}PLANO_DE_CORTE.pdf`, data:plano});
  else toast('O PDF da legenda não carregou; o ZIP vai só com os DXF.');
  return files;
}
function dxfChapa(ch, cfg) {
  let s = '0\nSECTION\n2\nHEADER\n9\n$ACADVER\n1\nAC1009\n9\n$INSUNITS\n70\n4\n0\nENDSEC\n0\nSECTION\n2\nENTITIES\n';
  const n2 = v => Math.round(v * 100) / 100;
  const vert = cfg.dxfOrientacao === 'vertical';
  const Wf = vert ? cfg.chapaL : cfg.chapaC, Hf = vert ? cfg.chapaC : cfg.chapaL;
  // (sx, sy): coordenadas da chapa na horizontal, origem no canto superior esquerdo, y para baixo
  const pt = (sx, sy) => {
    let x = sx, y = sy;
    if (vert) { x = cfg.chapaL - sy; y = sx; }        // gira 90° para deixar o lado maior no Y
    const Y = Hf - y;                                 // eixo Y para cima
    const z = cfg.dxfZero;
    return [n2(z === 'B' || z === 'D' ? x - Wf : x), n2(z === 'C' || z === 'D' ? Y - Hf : Y)];
  };
  const poly = (x, y, w, h, ly) => {
    s += `0\nPOLYLINE\n8\n${ly}\n66\n1\n70\n1\n10\n0\n20\n0\n30\n0\n`;
    [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].forEach(([a, b]) => { const [X, Y] = pt(a, b); s += `0\nVERTEX\n8\n${ly}\n10\n${X}\n20\n${Y}\n30\n0\n`; });
    s += '0\nSEQEND\n8\n' + ly + '\n';
  };
  poly(0, 0, cfg.chapaC, cfg.chapaL, 'CHAPA');
  ch.pecas.forEach(p => {
    const rfx = refilos(cfg), x0 = rfx.esq + p.x, y0 = rfx.sup + p.y;
    if (p.recorteL) {
      // peça em L: tira ao longo do comprimento (u) com largura d, mais tira ao longo da largura (v) com largura d
      const d = p.recorteL, loc = [[0, 0], [p.c, 0], [p.c, d], [d, d], [d, p.l], [0, p.l]];
      const pts = loc.map(([u, v]) => pt(x0 + (p.rot ? v : u), y0 + (p.rot ? u : v)));
      s += `0\nPOLYLINE\n8\nPECAS\n66\n1\n70\n1\n10\n0\n20\n0\n30\n0\n`;
      pts.forEach(([X, Y]) => s += `0\nVERTEX\n8\nPECAS\n10\n${X}\n20\n${Y}\n30\n0\n`);
      s += '0\nSEQEND\n8\nPECAS\n';
    } else poly(x0, y0, p.w, p.h, 'PECAS');
    rasgosPeca(p, cfg).forEach(g => {
      const a = p.rot ? [x0 + g.v0, y0 + g.u0] : [x0 + g.u0, y0 + g.v0];
      const b = p.rot ? [x0 + g.v1, y0 + g.u1] : [x0 + g.u1, y0 + g.v1];
      poly(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), g.ly || `RASGO_PROF_${String(cfg.canalFundo).replace('.', '_')}`);
    });
    furosPeca(p, cfg).forEach(fu => {
      const [X, Y] = pt(x0 + (p.rot ? fu.v : fu.u), y0 + (p.rot ? fu.u : fu.v));
      s += `0\nCIRCLE\n8\n${fu.ly}\n10\n${X}\n20\n${Y}\n30\n0\n40\n${fu.r}\n`;
    });
    {
      // rótulo centrado dentro da peça, no sentido do lado maior e pequeno o bastante para não sair dela
      const [ax, ay] = pt(x0, y0), [bx, by] = pt(x0 + p.w, y0 + p.h);
      const cx = n2((ax + bx) / 2), cy = n2((ay + by) / 2), DX = Math.abs(bx - ax), DY = Math.abs(by - ay);
      const deitado = DX >= DY, longo = Math.max(DX, DY), curto = Math.min(DX, DY);
      const cabe = tx => Math.min(30, (longo * 0.86) / (0.62 * tx.length), curto * 0.32);
      const cabeN = tx2 => Math.min(45, (longo * 0.8) / (0.62 * tx2.length), curto * 0.55);
      let tx = p._n != null ? String(p._n).padStart(2, '0') : ascii(`${p.cF}x${p.lF}`), h = p._n != null ? cabeN(tx) : cabe(tx);
      if (h >= 4) s += `0\nTEXT\n8\nTEXTO\n10\n${cx}\n20\n${cy}\n30\n0\n40\n${n2(h)}\n1\n${tx}\n50\n${deitado ? 0 : 90}\n72\n1\n73\n2\n11\n${cx}\n21\n${cy}\n31\n0\n`;
    }
  });
  return s + '0\nENDSEC\n0\nEOF\n';
}
const CRC_T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(b) { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC_T[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function zipStore(files) {
  const enc = new TextEncoder(), parts = [], central = []; let off = 0;
  for (const f of files) {
    const nm = enc.encode(f.name), crc = crc32(f.data), sz = f.data.length;
    const lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(12, 0x21, true);
    lh.setUint32(14, crc, true); lh.setUint32(18, sz, true); lh.setUint32(22, sz, true); lh.setUint16(26, nm.length, true);
    parts.push(new Uint8Array(lh.buffer), nm, f.data);
    const cd = new DataView(new ArrayBuffer(46));
    cd.setUint32(0, 0x02014b50, true); cd.setUint16(4, 20, true); cd.setUint16(6, 20, true); cd.setUint16(14, 0x21, true);
    cd.setUint32(16, crc, true); cd.setUint32(20, sz, true); cd.setUint32(24, sz, true); cd.setUint16(28, nm.length, true); cd.setUint32(42, off, true);
    central.push(new Uint8Array(cd.buffer), nm);
    off += 30 + nm.length + sz;
  }
  const cdSize = central.reduce((s, a) => s + a.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
  end.setUint32(12, cdSize, true); end.setUint32(16, off, true);
  return new Blob([...parts, ...central, new Uint8Array(end.buffer)], {type:'application/zip'});
}

/* ---------- aba Orçamento ---------- */
function renderOrc() {
  const c = calcular(), o = c.orc, cfg = db.cfg, p = projAtual();
  $('#tab-orcamento').innerHTML = `
    <div class="fita">
      <div class="rot">Total para ${esc(p.cliente || 'o cliente')}</div>
      <div class="val">${fmtR(o.total)}</div>
      <div class="sub">Custo ${fmtR(o.custo)}. Lucro ${fmtR(o.lucro)}.</div>
    </div>
    <h3>Composição</h3>
    <div class="tab-wrap orc"><table><tbody>
      ${o.linhas.map(l => `<tr><td>${esc(l.rot)}<small>${esc(l.det)}</small></td><td class="n">${fmtR(l.v)}</td></tr>`).join('')}
      <tr class="sub"><td>Materiais e ferragens</td><td class="n">${fmtR(o.mat)}</td></tr>
      <tr><td>Mão de obra <input class="pct" data-c="maoObra" inputmode="decimal" value="${cfg.maoObra}"> % dos materiais</td><td class="n">${fmtR(o.mo)}</td></tr>
      <tr><td>Instalação e frete <input class="pct" style="width:96px" data-c="instalacao" inputmode="decimal" value="${cfg.instalacao}"> R$</td><td class="n">${fmtR(+cfg.instalacao)}</td></tr>
      <tr class="sub"><td>Custo total</td><td class="n">${fmtR(o.custo)}</td></tr>
      <tr><td>Margem de lucro <input class="pct" data-c="margem" inputmode="decimal" value="${cfg.margem}"> %</td><td class="n">${fmtR(o.lucro)}</td></tr>
      <tr><td>Impostos <input class="pct" data-c="impostos" inputmode="decimal" value="${cfg.impostos}"> % sobre a venda</td><td class="n">${fmtR(o.imp)}</td></tr>
      <tr class="tot"><td>Preço de venda</td><td class="n">${fmtR(o.total)}</td></tr>
    </tbody></table></div>
    <p class="muted small">${cfg.unidadeChapa === 'm2' ? 'Chapas cobradas pela área usada, com 10% de perda.' : 'Chapas cobradas inteiras, pelo plano de corte.'} Preços unitários ficam em Precificação.</p>
    <h3>Condições da proposta</h3>
    <div class="card">
      <label class="f" style="margin-top:0"><span>Prazo de entrega</span><input data-c="prazo" value="${esc(cfg.prazo)}"></label>
      <label class="f"><span>Forma de pagamento</span><input data-c="pagamento" value="${esc(cfg.pagamento)}"></label>
      <label class="f"><span>Validade (dias)</span><input data-c="validade" inputmode="numeric" value="${cfg.validade}"></label>
    </div>
    <div class="acoes">
      <button class="btn so-dl" id="btnPDF">${IC.pdf} Gerar PDF da proposta</button>
      <button class="btn sec" id="btnTexto">Texto para WhatsApp</button>
    </div>
    <p class="muted small">O PDF do cliente mostra o 3D de cada ambiente, os módulos com valor de cada um e o total. Custos internos não aparecem.</p>`;
  $('#tab-orcamento').querySelectorAll('[data-c]').forEach(i => i.addEventListener('change', () => {
    const k = i.dataset.c;
    if (['prazo', 'pagamento'].includes(k)) cfg[k] = i.value.trim();
    else { const v = parseFloat(i.value.replace(',', '.')); cfg[k] = isNaN(v) ? 0 : Math.max(0, v); }
    mudouCfg();
  }));
  $('#btnPDF').addEventListener('click', gerarPDF);
  $('#btnTexto').addEventListener('click', abrirTexto);
}
function textoResumo() {
  const p = projAtual(), c = calcular(), cfg = db.cfg;
  let t = `*${cfg.empresa}*\nProposta: ${p.nome}${p.cliente ? `\nCliente: ${p.cliente}` : ''}\n`;
  p.ambientes.forEach(a => {
    if (!a.modulos.length) return;
    t += `\n*${a.nome}*\n`;
    a.modulos.forEach(m => t += `• ${m.nome} (${resumoCampos(m.tipo, m)} mm): ${detalhesMod(m)}, ${m.corFrente}. ${fmtR(c.valorMod[m.id])}\n`);
  });
  t += `\n*Total: ${fmtR(c.orc.total)}*\nPrazo: ${cfg.prazo}\nPagamento: ${cfg.pagamento}\nValidade: ${cfg.validade} dias`;
  return t;
}
function abrirTexto() {
  const t = textoResumo(), p = projAtual();
  const fone = (p.telefone || '').replace(/\D/g, '');
  const num = fone ? (fone.length <= 11 ? '55' + fone : fone) : '';
  abrirSheet(`<h2>Texto da proposta</h2>
    <textarea class="copia" id="txtCopia" readonly>${esc(t)}</textarea>
    <div class="acoes">
      <button class="btn" id="btnCopiar">Copiar texto</button>
      <a class="btn sec" href="https://wa.me/${num}?text=${encodeURIComponent(t)}" target="_blank" rel="noopener">Abrir no WhatsApp</a>
    </div>`);
  $('#btnCopiar').addEventListener('click', async () => {
    const ta = $('#txtCopia');
    try { await navigator.clipboard.writeText(t); toast('Texto copiado'); }
    catch (e) { ta.focus(); ta.select(); try { document.execCommand('copy'); toast('Texto copiado'); } catch (e2) { toast('Selecione o texto e copie manualmente'); } }
  });
}

/* ---------- páginas de configuração ---------- */
function campoCfg(rot, k, sufixo = '', tipo = 'decimal') {
  const v = k.startsWith('precos.') ? db.cfg.precos[k.slice(7)] : db.cfg[k];
  return `<label class="f"><span>${rot}${sufixo ? ` (${sufixo})` : ''}</span><input class="in" data-k="${esc(k)}" inputmode="${tipo}" value="${esc(v)}"></label>`;
}
const TEXTO_CFG = ['empresa', 'contato', 'nomeUsuario', 'prazo', 'pagamento'];
const valorSeg = v => v === 'true' ? true : v === 'false' ? false : /^-?\d+(\.\d+)?$/.test(v) ? +v : v;
function ligarCampos(el, depois) {
  const cfg = db.cfg;
  const fim = () => { cache = null; salvar(); if (depois) depois(); renderTudo(); };
  el.querySelectorAll('[data-k]').forEach(i => i.addEventListener('change', () => {
    const k = i.dataset.k;
    if (TEXTO_CFG.includes(k)) cfg[k] = i.value.trim();
    else {
      const v = parseFloat(i.value.replace(',', '.'));
      let val = isNaN(v) ? 0 : Math.max(0, v);
      if (k === 'diamMarcacao') val = clamp(val, 3, 5);
      if (k === 'chapaC') val = clamp(val, 600, 5000);
      if (k === 'chapaL') val = clamp(val, 400, 3000);
      if (k.startsWith('precos.')) cfg.precos[k.slice(7)] = val; else cfg[k] = val;
      i.value = val;
    }
    fim(); toast('Salvo');
  }));
  el.querySelectorAll('[data-b]').forEach(b => b.addEventListener('click', () => { cfg[b.dataset.b] = valorSeg(b.dataset.v); fim(); }));
  el.querySelectorAll('[data-cfgcor]').forEach(b => b.addEventListener('click', () => { cfg[b.dataset.cfgcor] = b.dataset.v; fim(); }));
}

/* ---------- modelo de construção (por modelo) ---------- */
const CM_CAMPOS = [
  {k:'estruturaMesa', r:'Tipo de Estrutura da Mesa', ic:'mesaEstrutura', ops:[['simples', 'Estrutura Simples'], ['dobrada', 'Estrutura Dobrada'], ['engrossada', 'Estrutura Engrossada']], d:'Dobrada: tampo e laterais com duas chapas coladas. Engrossada: tiras de engrosso nas bordas aparentes.'},
  {k:'descTampoG', r:'Adicionar Medidas ao Tampo', tituloPainel:'Descontar Medidas em mm em relação ao Tampo', ic:'mesaMedidas', layout:'linhas', sub:[
      {k:'descTampoLat', r:'Desconto das Laterais', t:'mm', dica:'Medida em milímetros (mm)'},
      {k:'descTampoTras', r:'Desconto da Parte Traseira', t:'mm', dica:'Medida em milímetros (mm)'},
      {k:'descTampoFrente', r:'Desconto da Parte Frontal', t:'mm', dica:'Medida em milímetros (mm)'}],
    fmt:() => 'Descontar Medidas em mm em relação ao Tampo'},
  {k:'distReguaTrasG', r:'Distância da Régua Traseira', ic:'mesaDistRegua', sub:[{k:'distReguaTras', r:'Distância da Régua Traseira', semTitulo:true, t:'mm', ilus:true, dica:'Medida em milímetros (mm)'}], fmt:() => 'Distância da Régua Traseira'},
  {k:'extremPainelG', r:'Ripa ou Friso nas Extremidades do Painel', tituloPainel:'Lado esquerdo', ic:'pnExtrem', sub:[
      {k:'extremEsq', r:'Lado esquerdo', semTitulo:true, ops:[['friso', 'Termina com Friso'], ['ripa', 'Termina com Ripa']]},
      {k:'extremDir', r:'Lado direito', ops:[['friso', 'Termina com Friso'], ['ripa', 'Termina com Ripa']]}],
    fmt:v => `Lado esquerdo - ${v.extremEsq === 'ripa' ? 'Termina com Ripa' : 'Termina com Friso'}, Lado direito - ${v.extremDir === 'ripa' ? 'Termina com Ripa' : 'Termina com Friso'}`,
    d:'Vale para os painéis de ripa usinada: termina com friso deixa um friso na borda; termina com ripa deixa a borda lisa, com uma ripa inteira.'},
  {k:'alinhReguaTopoG', r:'Alinhamento da Régua do Topo', ic:'largTravessa', sub:[{k:'folgaReguaTopo', r:'Alinhamento da Régua do Topo', semTitulo:true, t:'mm', ilus:true, dica:'Medida em milímetros (mm)', nota:'Distância entre a régua do topo e a primeira frente de gaveta.'}], fmt:v => `${fmtN(+v.folgaReguaTopo || 0)} mm`},
  {k:'constrSapateira', r:'Construção das Sapateiras', ic:'encaixeFundoGav', ops:[['com', 'Com Peça Traseira da Sapateira'], ['sem', 'Sem Peça Traseira da Sapateira']], d:'Sem peça traseira: a sapateira fica aberta atrás, só com a peça da frente.'},
  {k:'fundoGavS', r:'Construção das Gavetas', tituloPainel:'Fundo da gaveta', ic:'encaixeFundoGav', sub:[{k:'fundoGaveta', r:'Fundo da gaveta', semTitulo:true, ops:[['rasgo', 'Fundo Interno COM Rasgo'], ['semRasgo', 'Fundo Interno SEM Rasgo'], ['externo', 'Fundo Externo (por fora)'], ['rebaixoL', 'Fundo Rebaixo em L']]}],
    fmt:v => ({rasgo:'Fundo Interno COM Rasgo', semRasgo:'Fundo Interno SEM Rasgo', externo:'Fundo Externo (por fora)', rebaixoL:'Fundo Rebaixo em L'})[v.fundoGaveta] || 'Fundo Interno COM Rasgo'},
  {k:'engrossamento', r:'Tipo de Engrossamento', ic:'estrutura', ops:[['simples', 'Simples'], ['engrossado', 'Engrossado (duas chapas coladas)']], d:'Engrossado: a peça sai em duas chapas iguais para colar, com a margem de refilo da Engenharia do produto.'},
  {k:'acabRodapeBase', r:'Acabamento do Rodapé', ic:'larguraReguas', ops:[['sem', 'Rodapé sem Acabamento'], ['frontal', 'Rodapé com Acabamento Frontal'], ['todos', 'Rodapé com Acabamento em Todos os Lados']], d:'O acabamento é uma chapa a mais colada por fora da base, na espessura "Acabamento da Base".'},
  {k:'reguasInternasBase', r:'Réguas Internas', ic:'larguraReguas', ops:[['com', 'Base Com Réguas Internas'], ['sem', 'Base Sem Réguas Internas']], d:'Com réguas internas: travessas a cada 600 mm além das duas das pontas.'},
  {k:'reguasCimaBase', r:'Réguas em Cima', ic:'largTravessa', ops:[['sem', 'Base Sem Réguas em Cima'], ['com', 'Base Com Réguas em Cima']], d:'Com réguas em cima: duas réguas deitadas sobre a base, na frente e atrás, para apoiar o móvel.'},
  {k:'tipoEspTamb', r:'Tipo das Espessuras', ic:'espBaseG', ops:[['simples', 'Tamburato com Camada Simples'], ['dupla', 'Tamburato com Camada Dupla']], d:'Camada dupla: duas capas de cada lado.'},
  {k:'reguasIntTamb', r:'Réguas Internas', ic:'larguraReguas', ops:[['sem', 'Tamburato Sem Régua Interna'], ['com', 'Tamburato Com Régua Interna']], d:'Com régua interna: réguas a cada 400 mm no miolo.'},
  {k:'fixacaoPrat', r:'Método de Fixação', ic:'tipoMinifix', painel:'fixacao', fmt:v => v.suportePrat === 'pitao' ? 'Suporte Pino Prateleira Metal (Pitao) PCT 100' : 'Prateleira Fixa Parafusada'},
  {k:'fundoTorreGel', r:'Fundo da Torre de Geladeira', ic:'canalFundo', sub:[{k:'fundoTorreGel', r:'Fundo da Torre de Geladeira', semTitulo:true, ops:[['sem', 'Sem Fundo'], ['com', 'Com Fundo']]}], fmt:v => v.fundoTorreGel === 'com' ? 'Com Fundo' : 'Sem Fundo',
    d:'Com fundo: o vão da geladeira também recebe fundo, no tipo escolhido em Fundo do Módulo. O nicho de cima sempre tem fundo.'},
  {k:'furosCavilha', r:'Furos de cavilhas no Painel e na Ripa', ic:'pnCavilha', ops:[['sem', 'Sem furos de cavilhas no Painel e na Ripa'], ['com', 'Com furos de cavilhas no Painel e na Ripa']],
    d:'Com furos: cada ripa e o painel de fundo recebem furos Ø8 nos mesmos pontos, no meio da ripa e a cada 300 mm no máximo, para alinhar e colar com cavilha.'},
  {k:'tipoArmacao', r:'Selecione', tituloPainel:'Tipo de Armação', ic:'pnArmacao', ops:[['simples', 'Armação Simples'], ['caixa', 'Armação Caixa'], ['sem', 'Sem Armação']],
    d:'Armação simples: réguas deitadas atrás do painel. Armação caixa: réguas em pé, formando uma caixa rasa. A largura das réguas é a Largura padrão das réguas (Engenharia do produto > Estrutura).'},
  {k:'maoAmigaP', r:'Mão Amiga / Régua Facão', ic:'pnMaoAmiga', sub:[{k:'maoAmiga', r:'Mão Amiga / Régua Facão', semTitulo:true, ops:[['com', 'COM Mão Amiga'], ['sem', 'SEM Mão Amiga']]}],
    fmt:v => v.maoAmiga === 'com' ? 'COM Mão Amiga' : 'SEM Mão Amiga'},
  {k:'posArmacaoG', r:'Posição Armação', tituloPainel:'Posição Armação Lado Esquerdo', ic:'pnPosArm', sub:[
      {k:'posArmEsq', r:'Posição Armação Lado Esquerdo', semTitulo:true, ops:[['faceando', 'Faceando'], ['dentro', 'Com Dente para Dentro'], ['fora', 'Com Dente para Fora']]},
      {k:'posArmDir', r:'Posição Armação Lado Direito', ops:[['faceando', 'Faceando'], ['dentro', 'Com Dente para Dentro'], ['fora', 'Com Dente para Fora']]},
      {k:'posArmTopo', r:'Posição Armação Topo', ops:[['faceando', 'Faceando'], ['dentro', 'Com Dente para Dentro'], ['fora', 'Com Dente para Fora']]}],
    fmt:v => { const n = x => ({faceando:'Faceando', dentro:'Com Dente para Dentro', fora:'Com Dente para Fora'})[x] || 'Faceando'; return `Esquerda ${n(v.posArmEsq)}, Direita ${n(v.posArmDir)}, Topo ${n(v.posArmTopo)}`; },
    d:'Faceando: a armação acompanha a borda do painel. Com dente para dentro: a armação fica 20 mm para dentro. Com dente para fora: passa 20 mm da borda.'},
  {k:'sentidoVeio', r:'Sentido do Veio', ic:'pnVeio', ops:[['vertical', 'Vertical (Em Pé)'], ['horizontal', 'Horizontal (Deitado)']], nota:'Fazer mudanças no "Sentido do Veio" pode alterar o resultado final do móvel.'},
  {k:'fechamentoArm', r:'Fechamento da Armação', ic:'pnFechamento', ops:[['cima', 'Em Cima'], ['ambos', 'Em Cima e Embaixo'], ['baixo', 'Embaixo']]},
  {k:'divisaoPainel', r:'Divisão do Painel', ic:'pnDivisao', ops:[['600', 'Dividido a Cada 600mm'], ['inteiro', 'Painel Inteiro']]},
  {k:'fixacaoMesa', r:'Método de Fixação', ic:'tipoMinifix', painel:'fixacao', fmt:v => (OPS_FIX.find(o => o[0] === v.metodoFix) || [, 'Somente Parafuso'])[1]},
  {k:'rodapeCama', r:'Rodapé', ic:'larguraReguas', ops:[[false, 'Sem rodapé'], [true, 'Com rodapé']], fmt:v => v.rodapeCama ? 'Com rodapé' : 'Sem rodapé', d:'Com rodapé, a caixa fica apoiada num rodapé recuado com a altura das réguas (Estrutura).'},
  {k:'fixacaoCama', r:'Método de fixação', ic:'tipoMinifix', painel:'fixacao', fmt:v => NOME_FIX[v.metodoFix] || 'Somente parafuso'},
  {k:'reguaFrontalG', r:'Régua frontal', tituloPainel:'Tipo de régua', ic:'largTravessa', sub:[
      {k:'reguaFrontal', r:'Tipo de régua', semTitulo:true, ops:[['deitada', 'Régua DEITADA'], ['emPe', 'Régua em PÉ por dentro'], ['emPeFora', 'Régua em PÉ por fora'], ['J', 'Régua em J'], ['inteiro', 'Teto inteiriço']]},
      {k:'tamReguaFrontal', r:'Tamanho da régua', t:'mm', dica:'Medida em milímetros (mm)'},
      {k:'acabRegua', r:'Configuração de acabamento para a régua', ops:[['unica', 'Régua única'], ['L', 'Régua em L']]},
      {k:'folgaReguaTopo', r:'Folga entre régua e topo da porta', t:'mm', ilus:true, dica:'0 = alinhado ao topo do móvel', nota:'<b>Valor positivo:</b> a porta fica alinhada à régua, com deslocamento para baixo.<br><b>Valor negativo:</b> a porta ultrapassa a régua, ficando acima dela (porta passante).'}],
    fmt:v => ({deitada:'Régua DEITADA', emPe:'Régua em PÉ por dentro', emPeFora:'Régua em PÉ por fora', J:'Régua em J', inteiro:'Teto inteiriço'})[v.reguaFrontal]},
  {k:'posReguaFrontal', r:'Posição da régua frontal', ic:'largTravessa', sub:[{k:'posReguaFrontal', r:'Posição da régua frontal', semTitulo:true, ops:[['dentro', 'Régua por dentro das laterais'], ['cima', 'Régua por cima das laterais']],
      desab:(c, v) => v === 'cima' && c.reguaFrontal === 'emPe', notaSe:c => c.reguaFrontal === 'emPe' ? 'O "Régua por cima das laterais" está desabilitado para a configuração "Régua em PÉ por dentro".' : ''}],
    fmt:v => v.posReguaFrontal === 'cima' ? 'Régua por cima das laterais' : 'Régua por dentro das laterais'},
  {k:'tipoPratL', r:'Tipo de prateleira/ base/ teto em L', ic:'espPratG', ops:[['repartida', 'Prateleira repartida'], ['inteirica', 'Prateleira inteiriça']], d:'Repartida: base, teto e prateleiras saem em duas peças retas. Inteiriça: cada uma sai numa peça só em L, com recorte feito na CNC.'},
  {k:'tipoDobCanto', r:'Tipo de dobradiça no canto reto', ic:'marcDobradica', sub:[{k:'tipoDobCanto', r:'Tipo de dobradiça no canto reto', semTitulo:true, ops:[['simples', 'Dobradiça simples (reta ou curva)'], ['90', 'Dobradiça 90°']], nota:'Dobradiça reta ou curva fixada na régua de apoio.'}],
    fmt:v => v.tipoDobCanto === '90' ? 'Dobradiça 90°' : 'Dobradiça simples (reta ou curva)'},
  {k:'posLateralRodape', r:'Posição da lateral em relação ao rodapé', ic:'recuoRodape', ops:[['acima', 'Lateral acima do rodapé'], ['chao', 'Lateral cobrindo rodapé (encostar no chão)']], d:'Acima do rodapé: a caixa inteira apoia no rodapé. Cobrindo rodapé: as laterais descem até o chão e o rodapé fica entre elas.'},
  {k:'posTetoG', r:'Posição do teto', tituloPainel:'Teto e divisórias', ic:'folgaRegua', sub:[
      {k:'tetoDiv', r:'Teto e divisórias', semTitulo:true, ops:[['entre', 'Teto entre divisórias'], ['cima', 'Teto por cima das divisórias']]},
      {k:'posTopo', r:'Teto e laterais', ilusKey:'posTopoArm', ops:[['cima', 'Teto por cima das laterais'], ['entre', 'Teto por dentro das laterais']]}],
    fmt:v => `${v.tetoDiv === 'entre' ? 'Teto entre divisórias' : 'Teto por cima das divisórias'}, ${v.posTopo === 'cima' ? 'Teto por cima das laterais' : 'Teto por dentro das laterais'}`},
  {k:'opcoesRodape', r:'Opções do rodapé', ic:'larguraReguas', sub:[{k:'comRodape', r:'Rodapé', semTitulo:true, ops:[[true, 'Com rodapé'], [false, 'Sem rodapé']]}, {k:'acabRodape', r:'Acabamento para o rodapé', ops:[['todos', 'Acabamento em todos os lados e frontal'], ['frontal', 'Acabamento só na frente'], ['nenhum', 'Sem acabamento']]}],
    fmt:v => v.comRodape ? `Com rodapé, ${({todos:'Acabamento em todos os lados e frontal', frontal:'Acabamento só na frente', nenhum:'Sem acabamento'})[v.acabRodape]}` : 'Sem rodapé',
    d:'O rodapé tem a altura das réguas (Estrutura > Largura padrão das réguas) e fica recuado pelo Recuo do rodapé.'},
  {k:'posBase', r:'Posição da base', ic:'afastRegua', ops:[['entre', 'Base por dentro da lateral'], ['baixo', 'Base por baixo da lateral']]},
  {k:'tipoLaterais', r:'Tipo das laterais', ic:'estrutura', ops:[['simples', 'Lateral simples'], ['dupla', 'Lateral duplada (todos os lados)']], d:'Na lateral duplada, cada lateral leva uma segunda chapa colada por fora, e o vão interno diminui na mesma medida.'},
  {k:'posTopo', r:'Posição do topo', ic:'folgaRegua', ops:[['entre', 'Teto por dentro da lateral'], ['cima', 'Teto por cima da lateral']]},
  {k:'fundoModuloG', r:'Fundo do módulo', ic:'canalFundo', sub:[
      {k:'fundoModulo', r:'Fundo do módulo', semTitulo:true, ops:[['semRasgo', 'Fundo interno SEM rasgo'], ['rebaixoL', 'Fundo rebaixo em L'], ['rasgo', 'Fundo interno COM rasgo'], ['externo', 'Fundo externo (por fora)'], ['sem', 'Sem fundo']]},
      {k:'configFundo', r:'Configuração do fundo', ops:[['divDivisorias', 'Fundo dividido entre divisórias'], ['divDivPrat', 'Fundo dividido entre divisórias e prateleiras'], ['inteirico', 'Fundo inteiriço']]}],
    fmt:v => ({semRasgo:'Fundo interno SEM rasgo', rebaixoL:'Fundo rebaixo em L', rasgo:'Fundo interno COM rasgo', externo:'Fundo externo (por fora)', sem:'Sem fundo'})[v.fundoModulo]},
  {k:'reguasReforcoG', r:'Réguas de reforço', ic:'larguraReguas', sub:[
      {k:'reguasReforco', r:'Tipo de régua', semTitulo:true, ops:[['nenhuma', 'Sem réguas'], ['horizontais', 'Réguas horizontais paralelas'], ['topo', 'Régua horizontal no topo'], ['baixo', 'Régua horizontal em baixo'], ['verticais', 'Réguas verticais paralelas']]},
      {k:'altReguaReforco', r:'Altura da régua de reforço (mm)', t:'mm', dica:'Medida em milímetros (mm)'},
      {k:'opcaoReguaDiv', r:'Opções da régua (aplicável quando há divisória)', ops:[['inteiricaFundo', 'Régua inteiriça (por trás do fundo)'], ['porDivisoria', 'Uma régua para cada divisória'], ['inteiricaUsinada', 'Régua inteiriça (passa através das divisórias c/ usinagem)']]}],
    fmt:v => ({nenhuma:'Sem réguas', horizontais:'Réguas horizontais paralelas', topo:'Régua horizontal no topo', baixo:'Régua horizontal em baixo', verticais:'Réguas verticais paralelas'})[v.reguasReforco],
    nota:'Apenas a régua de reforço inteiriça pode ser utilizada em módulos com fundos internos ou fundo externo ou sem fundo.'},
  {k:'maoAmigaG', r:'Mão amiga / régua facão', ic:'largTravessa', sub:[
      {k:'maoAmiga', r:'Mão amiga', semTitulo:true, ops:[['com', 'COM mão amiga'], ['sem', 'SEM mão amiga']]},
      {k:'largMaoAmiga', r:'Largura da régua mão amiga', t:'mm', ilus:true, sufixo:true}],
    fmt:v => v.maoAmiga === 'com' ? 'COM mão amiga' : 'SEM mão amiga',
    d:'A mão amiga é a régua de pendurar: uma parte vai no módulo e a outra é parafusada na parede, e as duas se encaixam.'},
  {k:'filetamento', r:'Filetamento', ic:'descontoFita', ops:[['padrao', 'Filetamento Padrão'], ['todos', 'Filetamento Premium']], d:'No padrão, só os lados que ficam à vista recebem fita. No premium, todas as bordas das peças da caixa recebem fita.'},
  {k:'furacoes', r:'Furações', ic:'diamMarcacao', painel:'furos', fmt:v => v.furacoes === 'personalizar' ? 'Personalizado' : 'Padrão da conta'},
  {k:'ajustePortas', r:'Ajustes das Portas/ Frentes', tituloPainel:'Posição das portas/ frentes do módulo', ic:'descEmbutida', sub:[
      {k:'tipoFrente', r:'Posição', semTitulo:true, ops:[['sobrepor', 'Sobrepor'], ['embutir', 'Embutida']]},
      {k:'transpasse', r:'Transpasse entre portas de correr', t:'mm', ilus:true, dica:'Medida em milímetros (mm)'}],
    fmt:v => `${v.tipoFrente === 'embutir' ? 'Embutida' : 'Sobrepor'}${+v.transpasse > 0 ? ` com transpasse de ${fmtN(+v.transpasse)} mm` : ''}`,
    d:'A posição vale para os módulos novos deste modelo; cada módulo ainda pode ser trocado no editor. O transpasse fica guardado para quando houver portas de correr.'},
  {k:'gavetas', r:'Construção das Gavetas', tituloPainel:'Fundo da gaveta', ic:'encaixeFundoGav', sub:[
      {k:'fundoGaveta', r:'Fundo da gaveta', semTitulo:true, ops:[['rasgo', 'Fundo interno COM rasgo'], ['semRasgo', 'Fundo interno SEM rasgo'], ['externo', 'Fundo externo (por fora)'], ['rebaixoL', 'Fundo rebaixo em L']]},
      {k:'afastGaveta', r:'Afastamento entre gaveta e o fundo do móvel', sub2:'Espaço do final da gaveta até o fundo do móvel', t:'mm', ilus:true, dica:'Medida em milímetros (mm)'}],
    fmt:v => `${({rasgo:'Fundo interno COM rasgo', semRasgo:'Fundo interno SEM rasgo', externo:'Fundo externo (por fora)', rebaixoL:'Fundo rebaixo em L'})[v.fundoGaveta] || 'Fundo interno COM rasgo'}, ${fmtN(+v.afastGaveta)} mm de afastamento`},
  {k:'gavetasCorrer', r:'Construção das Gavetas', tituloPainel:'Fundo da gaveta', ic:'encaixeFundoGav', sub:[
      {k:'fundoGaveta', r:'Fundo da gaveta', semTitulo:true, ops:[['rasgo', 'Fundo interno COM rasgo'], ['semRasgo', 'Fundo interno SEM rasgo'], ['externo', 'Fundo externo (por fora)'], ['rebaixoL', 'Fundo rebaixo em L']]},
      {k:'afastGaveta', r:'Afastamento entre gaveta e o fundo do móvel', sub2:'Espaço do final da gaveta até o fundo do móvel', t:'mm', ilus:true, dica:'Medida em milímetros (mm)'}],
    fmt:v => `${({rasgo:'Fundo interno COM rasgo', semRasgo:'Fundo interno SEM rasgo', externo:'Fundo externo (por fora)', rebaixoL:'Fundo rebaixo em L'})[v.fundoGaveta] || 'Fundo interno COM rasgo'}, ${({dois:'Afastador nos Dois Lados', um:'Afastador em Um Lado', nenhum:'Sem Afastador'})[v.afastadorGav]}, ${fmtN(+v.afastGaveta)} mm de afastamento`},
  {k:'construcaoAvancosG', r:'Construção e avanços', tituloPainel:'Construção em guarda-roupas de correr', ic:'espDivG', sub:[
      {k:'construcaoAvancos', r:'Construção', semTitulo:true, ops:[['simples', 'Construção simples'], ['modular', 'Construção modular (em colunas)']]},
      {k:'posLateralRodape', r:'Posição da lateral em relação ao rodapé', ops:[['acima', 'Lateral acima do rodapé'], ['chao', 'Lateral cobrindo rodapé (encostar no chão)']]},
      {k:'avancoLateral', r:'Avanço da lateral', ops:[['recuada', 'Lateral recuada'], ['avancada', 'Lateral avançada']], nota:'Para adicionar "Lateral avançada", utilize as configurações de "Teto por cima das laterais" e "Base e teto avançados" ou "Teto por dentro das laterais".'},
      {k:'avancoBaseTopo', r:'Avanço da base e topo', ops:[['recuados', 'Base e teto recuados (adiciona réguas independentes)'], ['avancados', 'Base e teto avançados']]}],
    fmt:v => v.construcaoAvancos === 'modular' ? 'Construção modular (em colunas)' : 'Construção simples',
    d:'O avanço é a profundidade do trilho (Estrutura > Profundidade da régua da base do guarda-roupas). A construção modular fica guardada para quando houver colunas.'},
  {k:'recuoPrateleiras', r:'Recuo de prateleiras/divisões', tituloPainel:'Recuo de prateleiras/ divisões', ic:'recuoRasgo', layout:'linhas', sub:[{k:'recuoVert', r:'Recuo da divisão em PÉ:', t:'mm', dica:'Medida em milímetros (mm)'}, {k:'recuoHoriz', r:'Recuo da divisão DEITADA: (PRATELEIRA)', t:'mm', dica:'Medida em milímetros (mm)'}],
    fmt:v => `Recuo de ${fmtN(+v.recuoVert)} mm (vertical) e ${fmtN(+v.recuoHoriz)} mm (horizontal)`},
  {k:'fixacao', r:'Método de fixação', ic:'tipoMinifix', painel:'fixacao',
    fmt:v => `${NOME_FIX[v.metodoFix] || 'Somente parafuso'}, ${v.suportePrat === 'pitao' ? 'Suporte pino prateleira metal (pitão) PCT 100' : 'Prateleira fixa parafusada'}`},
];
const FITAS = [[0.45, 'Fita 0.45 mm'], [1, 'Fita 1 mm'], [2, 'Fita 2 mm']];
const CHAPAS = [[15, 'MDF 15 mm'], [18, 'MDF 18 mm']];
const CHAPAS_25 = [[15, 'MDF 15 mm'], [18, 'MDF 18 mm'], [25, 'MDF 25 mm']];
const CHAPAS_FUNDO = [['HDF 3', 'HDF 3 mm'], ['MDF 6', 'MDF 6 mm'], ['HDF 6', 'HDF 6 mm']];
const espTxt = (e, f) => `${typeof e === 'string' ? e : 'MDF ' + e} mm - Fita ${f} mm`;
const espTxtOld = (e, f) => `${typeof e === 'string' ? e : 'MDF ' + e} mm - Fita ${f} mm`;
const CM_ESP = [
  {esp:true, k:'espArmacaoG', r:'Armação', ic:'pnEspArm', sub:[{k:'espArmacao', r:'MDF', ops:CHAPAS_25}, {k:'fitaArmacao', r:'Fita de borda', ops:FITAS}], fmt:v => espTxt(v.espArmacao, v.fitaArmacao)},
  {esp:true, k:'espPainelG', r:'Painel', ic:'pnEspPainel', sub:[{k:'espPainel', r:'MDF', ops:[[6, 'MDF 6 mm'], [15, 'MDF 15 mm'], [18, 'MDF 18 mm'], [25, 'MDF 25 mm']]}, {k:'fitaPainel', r:'Fita de borda', ops:FITAS}], fmt:v => espTxt(v.espPainel, v.fitaPainel)},
  {esp:true, k:'espRipasG', r:'Ripas', ic:'pnEspRipas', sub:[{k:'espRipas', r:'MDF', ops:[[6, 'MDF 6 mm'], [15, 'MDF 15 mm'], [18, 'MDF 18 mm'], [25, 'MDF 25 mm']]}, {k:'fitaRipas', r:'Fita de borda', ops:FITAS}], fmt:v => espTxt(v.espRipas || 15, v.fitaRipas || 0.45)},
  {esp:true, k:'espTampoG', r:'Tampo', ic:'mesaEspTampo', sub:[{k:'espTampo', r:'MDF', ops:CHAPAS_25}, {k:'fitaTampo', r:'Fita de borda', ops:FITAS}], fmt:v => espTxt(v.espTampo, v.fitaTampo)},
  {esp:true, k:'espReguaTrasG', r:'Régua Traseira', ic:'mesaEspRegua', sub:[{k:'espReguaTras', r:'MDF', ops:CHAPAS_25}, {k:'fitaReguaTras', r:'Fita de borda', ops:FITAS}], fmt:v => espTxt(v.espReguaTras, v.fitaReguaTras)},
  {esp:true, k:'espExtMesaG', r:'Externa', ic:'mesaEspExterna', sub:[{k:'espCaixa', r:'MDF', ops:CHAPAS_25}, {k:'fitaCaixa', r:'Fita de borda', ops:FITAS}], fmt:v => espTxt(v.espCaixa, v.fitaCaixa), d:'Laterais da mesa.'},
  {esp:true, k:'espExtCamaG', r:'Externa', ic:'espCaixaG', sub:[{k:'espCaixa', r:'MDF', ops:CHAPAS_25}, {k:'fitaCaixa', r:'Fita de borda', ops:FITAS}], fmt:v => espTxt(v.espCaixa, v.fitaCaixa), d:'Laterais, cabeceira e peseira da caixa.'},
  {esp:true, k:'espIntCamaG', r:'Interna', ic:'espDivG', sub:[{k:'espIntCama', r:'MDF', ops:CHAPAS_25}, {k:'fitaIntCama', r:'Fita de borda', ops:FITAS}], fmt:v => espTxt(v.espIntCama, v.fitaIntCama), d:'Divisórias internas e réguas de apoio do estrado.'},
  {esp:true, k:'espBaseCamaG', r:'Base', ic:'espBaseG', sub:[{k:'espBaseCama', r:'MDF', ops:CHAPAS_25}, {k:'fitaBaseCama', r:'Fita de borda', ops:FITAS}], fmt:v => espTxt(v.espBaseCama, v.fitaBaseCama), d:'Fundo da caixa da cama.'},
  {esp:true, k:'espEstradoG', r:'Estrado', ic:'espFundoModG', sub:[{k:'espEstrado', r:'MDF', ops:[[6, 'MDF 6 mm'], [15, 'MDF 15 mm'], [18, 'MDF 18 mm'], [25, 'MDF 25 mm']]}, {k:'fitaEstrado', r:'Fita de borda', ops:FITAS}], fmt:v => espTxt(v.espEstrado, v.fitaEstrado)},
  {esp:true, k:'espAcabTrilhosG', r:'Acabamentos dos Trilhos', ic:'espAcabTrilhosG', sub:[{k:'espAcabTrilhos', r:'MDF', ops:CHAPAS_25}, {k:'fitaAcabTrilhos', r:'Fita de borda', ops:FITAS}], fmt:v => espTxt(v.espAcabTrilhos, v.fitaAcabTrilhos), d:'Réguas onde os trilhos das portas de correr são fixados, em cima e embaixo.'},
  {esp:true, k:'espBaseG', r:'Base', ic:'espBaseG', sub:[{k:'espBase', r:'MDF', ops:CHAPAS_25}, {k:'fitaBase', r:'Fita de borda', ops:FITAS}], fmt:v => espTxt(v.espBase, v.fitaBase), d:'Réguas e travessas que formam a estrutura do rodapé.'},
  {esp:true, k:'espAcabBaseG', r:'Acabamento da Base', ic:'espAcabBaseG', sub:[{k:'espAcabBase', r:'MDF', ops:CHAPAS_25}, {k:'fitaAcabBase', r:'Fita de borda', ops:FITAS}], fmt:v => espTxt(v.espBase, v.fitaAcabBase), notaTopo:'A espessura da base será aplicada no acabamento da base'},
  {esp:true, k:'espFrenteG', r:'Porta ou Frente', ic:'espFrenteG', sub:[{k:'espFrente', r:'MDF', ops:CHAPAS}, {k:'fitaFrente', r:'Fita de borda', ops:FITAS}], fmt:v => espTxt(v.espFrente, v.fitaFrente)},
  {esp:true, k:'espCaixaG', r:'Externa (Caixaria)', ic:'espCaixaG', sub:[{k:'espCaixa', r:'MDF', ops:CHAPAS_25}, {k:'fitaCaixa', r:'Fita de borda', ops:FITAS}], fmt:v => espTxt(v.espCaixa, v.fitaCaixa)},
  {esp:true, k:'espDivG', r:'Interna (divisórias)', ic:'espDivG', sub:[{k:'espDiv', r:'MDF', ops:CHAPAS_25}, {k:'fitaDiv', r:'Fita de borda', ops:FITAS}], fmt:v => espTxt(v.espDiv, v.fitaDiv), d:'Fica guardado para quando houver divisórias verticais.'},
  {esp:true, k:'espFrenteGavG', r:'Espessura da Frente da Gaveta', ic:'espFrenteG', sub:[{k:'espFrente', r:'MDF', ops:CHAPAS_25}, {k:'fitaFrente', r:'Fita de borda', ops:FITAS}], fmt:v => espTxt(v.espFrente, v.fitaFrente)},
  {esp:true, k:'espSapateiraG', r:'Interna (Sapateira)', ic:'espGavG', sub:[{k:'espSapateira', r:'MDF', ops:CHAPAS_25}, {k:'fitaSapateira', r:'Fita de borda', ops:FITAS}], fmt:v => espTxt(v.espSapateira || 15, v.fitaSapateira || 0.45)},
  {esp:true, k:'espGavG', r:'Interna (Gaveteiro)', ic:'espGavG', sub:[{k:'espGav', r:'MDF', ops:CHAPAS}, {k:'fitaGav', r:'Fita de borda', ops:FITAS}], fmt:v => espTxt(v.espGav, v.fitaGav), d:'Laterais, contra-frente e traseira das caixas de gaveta.'},
  {esp:true, k:'espPratG', r:'Prateleiras', ic:'espPratG', sub:[{k:'espPrat', r:'MDF', ops:CHAPAS_25}, {k:'fitaPrat', r:'Fita de borda', ops:FITAS}], fmt:v => espTxt(v.espPrat, v.fitaPrat)},
  {esp:true, k:'espFundoModG', r:'Fundo do Módulo', ic:'espFundoModG', sub:[{k:'espFundoMod', r:'MDF', ops:[[3, 'MDF 3 mm'], [6, 'MDF 6 mm'], [9, 'MDF 9 mm'], [15, 'MDF 15 mm'], [18, 'MDF 18 mm'], [25, 'MDF 25 mm']]}, {k:'fitaFundoMod', r:'Fita de borda', ops:FITAS}], fmt:v => espTxt(v.espFundoMod, v.fitaFundoMod), d:'A espessura do fundo também define a largura dos rasgos e o desconto das prateleiras.'},
  {esp:true, k:'espFundoGavG', r:'Fundo da Gaveta', ic:'espFundoGavG', sub:[{k:'espFundoGav', r:'MDF', ops:[[6, 'MDF 6 mm'], [9, 'MDF 9 mm'], [15, 'MDF 15 mm'], [18, 'MDF 18 mm'], [25, 'MDF 25 mm']]}, {k:'fitaFundoGav', r:'Fita de borda', ops:FITAS}], fmt:v => espTxt(v.espFundoGav, v.fitaFundoGav)},
  {esp:true, k:'espTampG', r:'Tamponamento', ic:'espTampG', sub:[{k:'espTamp', r:'MDF', ops:[[6, 'MDF 6 mm'], [15, 'MDF 15 mm'], [18, 'MDF 18 mm'], [25, 'MDF 25 mm']]}, {k:'fitaTamp', r:'Fita de borda', ops:FITAS}], fmt:v => espTxt(v.espTamp, v.fitaTamp)},
];

function constrAereo() { return {posBase:'baixo', tipoLaterais:'simples', posTopo:'cima', largMaoAmiga:100, parafusoCaixa:'4x40', metodoFixInt:'parafuso', parafusoInt:'4x40', fundoModulo:'rasgo', configFundo:'inteirico', reguasReforco:'horizontais', altReguaReforco:100, opcaoReguaDiv:'inteiricaFundo', maoAmiga:'com', filetamento:'padrao', furacoes:'conta', furosSel:null,
  tipoFrente:'sobrepor', transpasse:20, fundoGaveta:'rasgo', afastGaveta:5, recuoVert:5, recuoHoriz:5, metodoFix:'parafuso', suportePrat:'pitao', espFrente:15, fitaFrente:0.45, espCaixa:15, fitaCaixa:0.45, espDiv:15, fitaDiv:0.45, espGav:15, fitaGav:0.45, espPrat:15, fitaPrat:0.45, espFundoMod:6, fitaFundoMod:0.45, espFundoGav:6, fitaFundoGav:0.45, espTamp:15, fitaTamp:0.45}; }
function construcaoPadrao() {
  const c = db.cfg;
  return {posBase:c.montagem === 'lateraisEntre' ? 'baixo' : 'entre', tipoLaterais:'simples', posTopo:c.montagem === 'lateraisEntre' ? 'cima' : 'entre',
    fundoModulo:c.fundoPadrao ? (c.tipoFundo === 'encaixado' ? 'rasgo' : 'externo') : 'sem', configFundo:'inteirico', reguasReforco:'nenhuma', altReguaReforco:c.largTravessa, opcaoReguaDiv:'inteiricaFundo', maoAmiga:'sem', largMaoAmiga:c.largTravessa, filetamento:'padrao', furacoes:'conta',
    tipoFrente:'sobrepor', transpasse:0, fundoGaveta:c.encaixeFundoGav === 'pregado' ? 'externo' : 'rasgo', afastGaveta:0, recuoVert:0, recuoHoriz:c.recuoPrat,
    metodoFix:c.furoUniao ? 'minifix' : 'parafuso', parafusoCaixa:'4x40', metodoFixInt:'parafuso', parafusoInt:'4x40', suportePrat:c.furoPinos ? 'pitao' : 'fixa', espFrente:c.espPadrao, fitaFrente:c.espFita, espCaixa:c.espPadrao, fitaCaixa:c.espFita, espDiv:c.espPadrao, fitaDiv:c.espFita, espGav:15, fitaGav:c.espFita, espPrat:c.espPadrao, fitaPrat:c.espFita, espFundoMod:c.espFundo, fitaFundoMod:c.espFita, espFundoGav:6, fitaFundoGav:c.espFita, espTamp:c.espPadrao, fitaTamp:c.espFita, tipoDobCanto:'simples', tipoPratL:'repartida', rodapeCama:false, fixacaoCama:'parafuso', estruturaMesa:'simples', descTampoLat:0, descTampoEsq:0, descTampoDir:0, descTampoTras:0, descTampoFrente:0, distReguaTras:100, espTampo:15, fitaTampo:0.45, espReguaTras:15, fitaReguaTras:0.45, espIntCama:c.espPadrao, fitaIntCama:c.espFita, espBaseCama:c.espPadrao, fitaBaseCama:c.espFita, espEstrado:6, fitaEstrado:c.espFita, afastadorGav:'dois', reguaFrontal:c.topoBalcao === 'reguaEmPe' ? 'emPe' : c.topoBalcao === 'inteiro' ? 'inteiro' : 'deitada', posReguaFrontal:'dentro', tamReguaFrontal:c.largTravessa, acabRegua:'unica', folgaReguaTopo:0, construcaoAvancos:'simples', avancoLateral:'recuada', avancoBaseTopo:'recuados', espAcabTrilhos:c.espPadrao, fitaAcabTrilhos:c.espFita, posLateralRodape:'acima', tetoDiv:'cima', comRodape:false, acabRodape:'todos', espBase:c.espPadrao, fitaBase:c.espFita, espAcabBase:c.espPadrao, fitaAcabBase:c.espFita};
}
const ORDEM_CM = {
  torres:{c:['posBase', 'tipoLaterais', 'posReguaFrontal', 'fundoModuloG', 'reguasReforcoG', 'filetamento', 'furacoes', 'ajustePortas', 'gavetas', 'recuoPrateleiras', 'fixacao'],
    e:['espFrenteG', 'espCaixaG', 'espDivG', 'espGavG', 'espPratG', 'espFundoGavG', 'espFundoModG', 'espTampG']},
  paineis:{c:['filetamento', 'furacoes', 'extremPainelG', 'tipoArmacao', 'maoAmigaP', 'posArmacaoG', 'sentidoVeio', 'fechamentoArm', 'divisaoPainel', 'fixacaoMesa'], e:['espArmacaoG', 'espPainelG']},
  mesas:{c:['estruturaMesa', 'descTampoG', 'distReguaTrasG', 'filetamento', 'furacoes', 'fixacaoMesa'], e:['espTampoG', 'espReguaTrasG', 'espExtMesaG']},
  camas:{c:['rodapeCama', 'filetamento', 'furacoes', 'fixacaoCama'], e:['espExtCamaG', 'espIntCamaG', 'espBaseCamaG', 'espEstradoG']},
  correrSuspenso:{c:['posLateralRodape', 'posBase', 'posTetoG', 'opcoesRodape', 'fundoModuloG', 'filetamento', 'furacoes', 'ajustePortas', 'gavetasCorrer', 'recuoPrateleiras', 'fixacao'],
    e:['espFrenteG', 'espCaixaG', 'espDivG', 'espGavG', 'espPratG', 'espFundoModG', 'espBaseG', 'espAcabBaseG', 'espFundoGavG', 'espTampG']},
  correrCanto:{c:['posLateralRodape', 'posBase', 'posTetoG', 'opcoesRodape', 'fundoModuloG', 'filetamento', 'furacoes', 'ajustePortas', 'gavetasCorrer', 'recuoPrateleiras', 'fixacao'],
    e:['espFrenteG', 'espCaixaG', 'espDivG', 'espGavG', 'espPratG', 'espFundoModG', 'espBaseG', 'espAcabBaseG', 'espAcabTrilhosG', 'espFundoGavG', 'espTampG']},
  correr:{c:['posBase', 'posTetoG', 'opcoesRodape', 'construcaoAvancosG', 'fundoModuloG', 'filetamento', 'furacoes', 'ajustePortas', 'gavetasCorrer', 'recuoPrateleiras', 'fixacao'],
    e:['espFrenteG', 'espCaixaG', 'espDivG', 'espGavG', 'espPratG', 'espFundoModG', 'espBaseG', 'espAcabBaseG', 'espFundoGavG', 'espAcabTrilhosG', 'espTampG']},
  roupeiros:{c:['posLateralRodape', 'posBase', 'posTetoG', 'opcoesRodape', 'fundoModuloG', 'filetamento', 'furacoes', 'ajustePortas', 'gavetas', 'recuoPrateleiras', 'fixacao'],
    e:['espFrenteG', 'espCaixaG', 'espDivG', 'espGavG', 'espPratG', 'espFundoModG', 'espBaseG', 'espAcabBaseG', 'espFundoGavG', 'espTampG']},
  balcoes:{c:['posBase', 'tipoLaterais', 'reguaFrontalG', 'posReguaFrontal', 'fundoModuloG', 'reguasReforcoG', 'filetamento', 'furacoes', 'ajustePortas', 'gavetas', 'recuoPrateleiras', 'fixacao'],
    e:['espFrenteG', 'espCaixaG', 'espDivG', 'espGavG', 'espPratG', 'espFundoModG', 'espFundoGavG', 'espTampG']},
  balcoesRod:{c:['posBase', 'tipoLaterais', 'reguaFrontalG', 'posReguaFrontal', 'fundoModuloG', 'reguasReforcoG', 'filetamento', 'furacoes', 'ajustePortas', 'gavetas', 'recuoPrateleiras', 'fixacao'],
    e:['espFrenteG', 'espCaixaG', 'espDivG', 'espGavG', 'espPratG', 'espFundoModG', 'espFundoGavG', 'espBaseG', 'espTampG']},
  padrao:{c:['posBase', 'tipoLaterais', 'posTopo', 'fundoModuloG', 'reguasReforcoG', 'maoAmigaG', 'filetamento', 'furacoes', 'ajustePortas', 'gavetas', 'recuoPrateleiras', 'fixacao'],
    e:['espFrenteG', 'espCaixaG', 'espDivG', 'espGavG', 'espPratG', 'espFundoModG', 'espFundoGavG', 'espTampG']},
};
function constrPainel() { return {filetamento:'padrao', furacoes:'conta', furosSel:null, extremEsq:'friso', extremDir:'friso', tipoArmacao:'simples', maoAmiga:'com', posArmEsq:'faceando', posArmDir:'faceando', posArmTopo:'faceando',
  sentidoVeio:'horizontal', fechamentoArm:'ambos', divisaoPainel:'inteiro', metodoFix:'parafuso', parafusoCaixa:'4x40', metodoFixInt:'parafuso', parafusoInt:'4x40', espArmacao:15, fitaArmacao:0.45, espPainel:15, fitaPainel:0.45, espRipas:15, fitaRipas:0.45, furosCavilha:'sem'}; }
function constrTorre() { return {...constrGiro(), posBase:'baixo', tipoLaterais:'simples', posReguaFrontal:'cima', fundoModulo:'rasgo', configFundo:'inteirico', reguasReforco:'horizontais', altReguaReforco:100, opcaoReguaDiv:'inteiricaFundo',
  filetamento:'padrao', furacoes:'conta', tipoFrente:'sobrepor', transpasse:0, fundoGaveta:'rasgo', afastGaveta:5, recuoVert:5, recuoHoriz:5, metodoFix:'parafuso', suportePrat:'pitao', comRodape:false}; }
function constrAvulsa() { return {filetamento:'padrao', furacoes:'conta', furosSel:null, metodoFix:'parafuso', parafusoCaixa:'4x40', metodoFixInt:'parafuso', parafusoInt:'4x40', suportePrat:'pitao', engrossamento:'simples',
  acabRodapeBase:'sem', reguasInternasBase:'com', reguasCimaBase:'sem', tipoEspTamb:'simples', reguasIntTamb:'sem', maoAmiga:'com', fechamentoArm:'ambos',
  espPrat:15, fitaPrat:0.45, espCaixa:15, fitaCaixa:0.45, espBase:15, fitaBase:0.45, espAcabBase:15, fitaAcabBase:0.45, espAcabTrilhos:15, fitaAcabTrilhos:0.45, espIntCama:15, fitaIntCama:0.45, espArmacao:15, fitaArmacao:0.45,
  espFrente:15, fitaFrente:0.45, espGav:15, fitaGav:0.45, espFundoGav:6, fitaFundoGav:0.45, espFundoMod:6, fitaFundoMod:0.45, espSapateira:15, fitaSapateira:0.45, constrSapateira:'com', fundoGaveta:'rasgo', afastGaveta:5, afastadorGav:'dois', folgaReguaTopo:20, tipoFrente:'sobrepor', transpasse:0}; }
function camposCM(tipo) {
  const T = TIPOS[tipo] || {};
  if (T.cmC) return {c:T.cmC.map(k => CM_CAMPOS.find(x => x.k === k)).filter(Boolean), e:T.cmE.map(k => CM_ESP.find(x => x.k === k)).filter(Boolean)};
  const o0 = T.cat === 'balcoes' && T.rodape ? ORDEM_CM.balcoesRod : T.correr === 'suspenso' ? ORDEM_CM.correrSuspenso : T.correr && T.canto ? ORDEM_CM.correrCanto : T.correr ? ORDEM_CM.correr : ORDEM_CM[T.cat] || ORDEM_CM.padrao;
  let o = T.canto && !T.correr ? {c:['tipoDobCanto', ...o0.c], e:o0.e} : o0;
  if (kindDe(tipo) === 'cantoL') {
    const c = [...o.c].filter(k => k !== 'tipoLaterais' || T.cat !== 'balcoes' || T.rodape); if (T.cat === 'aereos') { const gi = c.indexOf('gavetas'); if (gi >= 0) c.splice(gi, 1); } const i = c.indexOf('recuoPrateleiras'); c.splice(i + 1, 0, 'tipoPratL');
    o = {c, e:T.cat === 'roupeiros' ? o.e.filter(k => k !== 'espFundoGavG') : o.e};
  }
  if (T.cat === 'torres' && T.geladeira) { const c = [...o.c]; c.splice(c.indexOf('posReguaFrontal') + 1, 0, 'fundoTorreGel'); o = {c, e:o.e.filter(k => k !== 'espFundoGavG')}; }
  if (T.cat === 'paineis' && ['ripaUsinada', 'ripaLarga'].includes(T.estilo)) o = {c:o.c, e:[...o.e, 'espRipasG']};
  if (T.cat === 'paineis' && T.estilo === 'ripaLarga') { const c = [...o.c]; c.splice(c.indexOf('extremPainelG') + 1, 0, 'furosCavilha'); o = {c, e:o.e}; }
  return {c:o.c.map(k => CM_CAMPOS.find(x => x.k === k)).filter(Boolean), e:o.e.map(k => CM_ESP.find(x => x.k === k)).filter(Boolean)};
}
function constrGiro() { return {tamReguaFrontal:85, acabRegua:'unica', folgaReguaTopo:0, posLateralRodape:'acima', posBase:'baixo', posTopo:'cima', tetoDiv:'cima', comRodape:true, acabRodape:'todos', fundoModulo:'rasgo', configFundo:'inteirico',
  filetamento:'padrao', furacoes:'conta', tipoFrente:'sobrepor', transpasse:0, fundoGaveta:'rasgo', afastGaveta:5, recuoVert:5, recuoHoriz:5, metodoFix:'parafuso', parafusoCaixa:'4x40', metodoFixInt:'parafuso', parafusoInt:'4x40', suportePrat:'pitao',
  reguasReforco:'nenhuma', maoAmiga:'sem', espFrente:15, fitaFrente:0.45, espCaixa:15, fitaCaixa:0.45, espDiv:15, fitaDiv:0.45, espGav:15, fitaGav:0.45, espPrat:15, fitaPrat:0.45,
  espFundoMod:6, fitaFundoMod:0.45, espBase:15, fitaBase:0.45, espAcabBase:15, fitaAcabBase:0.45, espFundoGav:6, fitaFundoGav:0.45, espTamp:15, fitaTamp:0.45}; }
function construcaoDe(tipo) { return {...construcaoPadrao(), ...((db.construcao || {})[tipo] || {})}; }
function cfgModulo(m, cfg) {
  if (!['caixa', 'cantoL', 'cama', 'mesa', 'torre'].includes(kindDe(m.tipo)) && !TIPOS[m.tipo]?.cm) return cfg;
  let cm = construcaoDe(m.tipo);
  const fundoTipo = ({rasgo:'encaixado', rebaixoL:'rebaixo', semRasgo:'interno', externo:'sobreposto', sobreposto:'sobreposto', sem:'nenhum'})[cm.fundoModulo] || 'sobreposto';
  if (TIPOS[m.tipo]?.cat === 'balcoes') cm = {...cm, comRodape:!!TIPOS[m.tipo]?.rodape, posLateralRodape:'chao', acabRodape:'frontal'};
  if (TIPOS[m.tipo]?.cat === 'balcoes' && cm.reguaFrontal === 'emPe') cm = {...cm, posReguaFrontal:'dentro'};
  if (TIPOS[m.tipo]?.cat === 'balcoes' && cm.posReguaFrontal) cm = {...cm, posTopo:cm.posReguaFrontal === 'cima' ? 'cima' : 'entre'};
  const usaRod = ['roupeiros', 'balcoes'].includes(TIPOS[m.tipo]?.cat) && cm.comRodape && ['caixa', 'cantoL', 'cama', 'mesa'].includes(kindDe(m.tipo));
  return {...cfg, tipoFundo:fundoTipo, _configFundo:cm.configFundo, _rodape:usaRod ? {lat:cm.posLateralRodape, acab:cm.acabRodape, espBase:+cm.espBase, espAcab:+cm.espBase, h:cfg.larguraReguas} : null, recuoPrat:+cm.recuoHoriz,
    encaixeFundoGav:({externo:'pregado', pregado:'pregado', semRasgo:'interno', rebaixoL:'rebaixo'})[cm.fundoGaveta] || (cfg.encaixeFundoGav === 'pregado' ? '4lados' : cfg.encaixeFundoGav),
    _afastGaveta:+cm.afastGaveta,
    _descFundo:(() => { const e = (typeof cm.espFundoMod === 'number' ? cm.espFundoMod : parseFloat(String(cm.espFundoMod).split(' ')[1])) || cfg.espFundo; return !m.fundo || fundoTipo === 'nenhum' ? 0 : fundoTipo === 'encaixado' ? cfg.recuoRasgoLat + e + cfg.vaoRasgoMovel : fundoTipo === 'interno' ? cfg.recuoRasgoLat + e : fundoTipo === 'rebaixo' ? e : 0; })(),
    montagem:cm.posBase === 'baixo' ? 'lateraisEntre' : 'baseEntre',
    _posBase:m.posBaseM || cm.posBase, _posTopo:m.posTopoM || cm.posTopo, _lateralDupla:cm.tipoLaterais === 'dupla', _pratL:cm.tipoPratL, _dobCanto:cm.tipoDobCanto, _mesa:{est:cm.estruturaMesa, dE:+(cm.descTampoLat ?? cm.descTampoEsq) || 0, dD:+(cm.descTampoLat ?? cm.descTampoDir) || 0, dT:+cm.descTampoTras || 0, dF:+cm.descTampoFrente || 0, dist:+cm.distReguaTras || 0, et:+cm.espTampo || 15, er:+cm.espReguaTras || 15}, _cama:{rod:!!cm.rodapeCama, ei:+cm.espIntCama, eb:+cm.espBaseCama, ee:+cm.espEstrado}, _reguaPorCima:cm.posReguaFrontal === 'cima' || cm.reguaFrontal === 'emPeFora', _reguaJ:cm.reguaFrontal === 'J', _acabReguaL:cm.acabRegua === 'L', _folgaReguaTopo:['balcoes', 'gavetas'].includes(TIPOS[m.tipo]?.cat) ? +cm.folgaReguaTopo || 0 : undefined, largTravessa:TIPOS[m.tipo]?.cat === 'balcoes' && +cm.tamReguaFrontal ? +cm.tamReguaFrontal : cfg.largTravessa, _avLat:cm.avancoLateral === 'avancada', _avBT:cm.avancoBaseTopo === 'avancados', _ladosAfast:({dois:2, um:1, nenhum:0})[cm.afastadorGav] ?? 2, _espTrilho:+cm.espAcabTrilhos, _filetamento:cm.filetamento, _semFuros:cm.furacoes === 'personalizar' && cm.furosSel ? Object.fromEntries(Object.entries(cm.furosSel).filter(([, v]) => !v).map(([k]) => [k, true])) : null,
    _reguasReforco:cm.reguasReforco, _altRegua:+cm.altReguaReforco || cfg.largTravessa, _maoAmiga:cm.maoAmiga, _transpasse:+cm.transpasse || 20, _largMao:+cm.largMaoAmiga || cfg.largTravessa,
    _mx:['parafuso', 'semFuro'].includes(cm.metodoFix) ? 'nenhum' : ['cavilha', 'soCavilha'].includes(cm.metodoFix) ? 'cavilha8' : undefined, _pinos:cm.suportePrat === 'pitao',
    _fitaCaixa:+cm.fitaCaixa, _fitaFrente:+cm.fitaFrente,
    _espPrat:+cm.espPrat, _fitaPrat:+cm.fitaPrat, _espGav:+cm.espGav, _fitaGav:+cm.fitaGav, _espTamp:+cm.espTamp, _fitaTamp:+cm.fitaTamp,
    espFundo:(typeof cm.espFundoMod === 'number' ? cm.espFundoMod : parseFloat(String(cm.espFundoMod).split(' ')[1])) || cfg.espFundo, _matFundo:typeof cm.espFundoMod === 'number' ? `MDF ${cm.espFundoMod}` : String(cm.espFundoMod), _matFundoGav:typeof cm.espFundoGav === 'number' ? `MDF ${cm.espFundoGav}` : String(cm.espFundoGav),
    _espFundoGav:(typeof cm.espFundoGav === 'number' ? cm.espFundoGav : parseFloat(String(cm.espFundoGav).split(' ')[1])) || cfg.espFundo};
}
let cmTmp = null, cmTipo = null, cmRetorno = null;
function voltarCM() { if (cmRetorno) cmRetorno(); else abrirModelo(cmTipo, true); }
function salvarCMAtual() {
  db.construcao = db.construcao || {};
  const pad = construcaoPadrao(), dif = {};
  Object.keys(cmTmp).forEach(k => { if (String(cmTmp[k]) !== String(pad[k])) dif[k] = cmTmp[k]; });
  if (Object.keys(dif).length) db.construcao[cmTipo] = dif; else delete db.construcao[cmTipo];
  mudouCfg();
}
function abrirPrefConstrucao(tipo, manter) {
  if (!manter) { cmTipo = tipo; cmTmp = construcaoDe(tipo); }
  document.querySelector('.pc-fundo')?.remove();
  const T = TIPOS[cmTipo], nome = padraoTipo(cmTipo).nome, cm = camposCM(cmTipo);
  const irmaos = Object.keys(TIPOS).filter(k => TIPOS[k].cat === T.cat && (['caixa', 'cantoL', 'cama', 'mesa', 'painel', 'torre'].includes(kindDe(k)) || TIPOS[k].cm));
  const icone = c => ICO_PAINEL[c.ic] || ICO_MESA[c.ic] || ICO_CAMPO[c.ic] || ICS[c.ic] || '';
  const item = c => `<button class="pc-item" data-pc="${c.k}"><span class="pc-ic">${icone(c)}</span><span class="pc-tx"><b>${c.r}</b><span>${esc(valorCM(c, cmTmp))}</span></span><svg class="pc-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg></button>`;
  const f = document.createElement('div'); f.className = 'ad-fundo pc-fundo';
  const fechar = () => { f.remove(); cmRetorno = null; document.removeEventListener('keydown', esc1); if (!$('#edt')?.hidden) renderEditor(); };
  const esc1 = e => { if (e.key === 'Escape' && !$('#sheet').classList.contains('open')) fechar(); };
  document.addEventListener('keydown', esc1);
  const desenhar = () => {
    f.innerHTML = `<div class="ad-modal pc-modal" role="dialog" aria-modal="true" aria-labelledby="pcTit">
      <div class="ad-cab"><h2 id="pcTit" class="pc-tit"><svg viewBox="0 0 24 24" fill="none" stroke="#3B4FE0" stroke-width="2.2" stroke-linecap="round"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/></svg>Preferências de Construção</h2>
        <span class="pc-acoes"><button class="pc-tut" id="pcTut" aria-expanded="${!!f._tut}"><svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="#3B4FE0"/></svg>Ver Tutorial</button><button class="ad-x" aria-label="Fechar">×</button></span></div>
      <div class="pc-corpo">
        ${f._tut ? `<div class="pc-tutorial"><b>Como funciona</b><p>Cada item define como as peças do modelo <b>${esc(nome)}</b> são calculadas: posição da base e do topo, tipo de fundo, réguas, filetamento, furações, folgas das portas, gavetas e fixação. Clique num item, escolha a opção e conclua: a mudança é salva na hora e vale para todos os módulos deste modelo, inclusive os que já estão no projeto.</p><p>Em <b>Espessuras do MDF</b> você escolhe a chapa e a fita de cada parte (caixa, divisórias, prateleiras, portas, fundo…).</p></div>` : ''}
        <label class="pc-sel"><span>Preferências para ${esc(nome)}</span><select id="pcTipo" class="in">${irmaos.map(k => `<option value="${k}" ${k === cmTipo ? 'selected' : ''}>${esc(padraoTipo(k).nome)} - Modelo Padrão</option>`).join('')}</select></label>
      </div>
      ${cm.e.length ? `<button class="pc-esp" id="pcEsp" aria-expanded="${!!f._esp}"><span class="pc-esp-ic"><svg viewBox="0 0 24 24" fill="none" stroke="#3B4FE0" stroke-width="1.8" stroke-linecap="round"><path d="M12 3v18M8 7v10M16 7v10M4 12h4M16 12h4"/></svg></span><span><b>Espessuras do MDF</b><span>Espessuras externas, internas, divisões…</span></span><span class="pc-esp-car">${f._esp ? '⌃' : '⌄'}</span></button>
        ${f._esp ? `<div class="pc-grade pc-grade-esp">${cm.e.map(item).join('')}</div>` : ''}` : ''}
      <div class="pc-grade">${cm.c.map(item).join('') || '<p class="muted">Este modelo não tem opções de construção.</p>'}</div>
      <div class="pc-pe"><button class="btn sec" id="pcTodos">Usar em todos de ${esc((CATS.find(x => x.id === T.cat) || {}).nome || 'este grupo')}</button><button class="btn pc-ok" id="pcOk">Concluir</button></div>
    </div>`;
    f.querySelector('.ad-x').addEventListener('click', fechar);
    f.querySelector('#pcOk').addEventListener('click', fechar);
    f.querySelector('#pcTut').addEventListener('click', () => { f._tut = !f._tut; desenhar(); });
    f.querySelector('#pcEsp')?.addEventListener('click', () => { f._esp = !f._esp; desenhar(); });
    f.querySelector('#pcTipo').addEventListener('change', e => { const esp = f._esp; f.remove(); abrirPrefConstrucao(e.target.value); if (esp) document.querySelector('#pcEsp')?.click(); });
    f.querySelector('#pcTodos').addEventListener('click', () => {
      db.construcao = db.construcao || {};
      const pad = construcaoPadrao(), dif = {};
      Object.keys(cmTmp).forEach(k => { if (String(cmTmp[k]) !== String(pad[k])) dif[k] = cmTmp[k]; });
      const antes = {}; irmaos.forEach(k => { antes[k] = db.construcao[k]; db.construcao[k] = {...dif}; });
      mudouCfg(); renderEditor();
      toast(`Construção aplicada a ${plural(irmaos.length, 'modelo')}`, () => { irmaos.forEach(k => { if (antes[k]) db.construcao[k] = antes[k]; else delete db.construcao[k]; }); mudouCfg(); renderEditor(); });
    });
    f.querySelectorAll('[data-pc]').forEach(b => b.addEventListener('click', () => {
      const esp = f._esp, tut = f._tut;
      f.remove(); document.removeEventListener('keydown', esc1);
      cmRetorno = () => { salvarCMAtual(); fecharSheet(); if (!$('#edt')?.hidden) renderEditor(); abrirPrefConstrucao(cmTipo, true); const nf = document.querySelector('.pc-fundo'); if (nf) { nf._esp = esp; nf._tut = tut; if (esp || tut) nf.querySelector(esp ? '#pcEsp' : '#pcTut')?.click(); } };
      abrirItemCM(b.dataset.pc);
      $('#sheet').style.zIndex = 72; $('#sheetBg').style.zIndex = 71;
      const limpa = new MutationObserver(() => { if (!$('#sheet').classList.contains('open')) { $('#sheet').style.zIndex = ''; $('#sheetBg').style.zIndex = ''; limpa.disconnect(); if (!document.querySelector('.pc-fundo') && cmRetorno) { const r = cmRetorno; r(); } } });
      limpa.observe($('#sheet'), {attributes:true, attributeFilter:['class']});
    }));
  };
  f.addEventListener('pointerdown', e => { if (e.target === f) fechar(); });
  document.body.appendChild(f); desenhar();
}
function valorCM(c, v) { return c.sub || c.painel ? c.fmt(v) : (c.ops.find(o => String(o[0]) === String(v[c.k])) || [, v[c.k]])[1]; }
function abrirModelo(tipo, manter) {
  if (!manter) { cmTipo = tipo; cmTmp = construcaoDe(tipo); }
  const t = padraoTipo(tipo), caixaK = ['caixa', 'cantoL', 'cama', 'mesa', 'painel', 'torre'].includes(kindDe(tipo)) || !!TIPOS[tipo]?.cm;
  const item = c => `<button class="alt-item" data-cm="${c.k}"><span class="alt-ic">${ICO_PAINEL[c.ic] || ICO_MESA[c.ic] || ICO_CAMPO[c.ic] || ICS[c.ic] || ''}</span><span class="alt-tx"><b>${c.r}</b><span>${esc(valorCM(c, cmTmp))}</span></span><svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg></button>`;
  const s = abrirSheet(`
    <div class="campo-topo">${iconeTipo(tipo)}<div><div class="muted small">Modelo de construção</div><h2 style="margin:0">${esc(t.nome)}</h2></div></div>
    ${caixaK ? `<h3 class="cm-sec">Construção</h3><div class="alt-grid">${camposCM(tipo).c.map(item).join('')}</div>
    <h3 class="cm-sec">Espessuras</h3><div class="alt-grid">${camposCM(tipo).e.map(item).join('')}</div>` : '<p class="muted">Este modelo não tem opções de construção da caixa. Ajuste as medidas padrão abaixo.</p>'}
    <h3 class="cm-sec">Medidas padrão</h3>
    <button class="alt-item" id="cmMedidas"><span class="alt-ic">${iconeTipo(tipo)}</span><span class="alt-tx"><b>Medidas e configuração</b><span>${resumoCampos(tipo, t)}${t.prat ? `, ${plural(t.prat, 'prateleira')}` : ''}${t.portas ? `, ${plural(t.portas, 'porta')}` : ''}</span></span><svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg></button>
    ${caixaK ? `<button class="btn sec blk" id="cmTodos" style="margin-top:16px">Usar esta construção em todos de ${esc((CATS.find(x => x.id === TIPOS[tipo].cat) || {}).nome || 'este grupo')}</button>` : ''}
    <div class="acoes"><button class="btn sec" id="cmVoltar">Voltar</button>${caixaK ? '<button class="btn" id="cmSalvar">Salvar</button>' : ''}</div>`);
  $('#sheet').classList.add('larga');
  s.querySelectorAll('[data-cm]').forEach(b => b.addEventListener('click', () => abrirItemCM(b.dataset.cm)));
  $('#cmMedidas').addEventListener('click', () => { editTmp = mod(tipo); editId = null; editModo = 'modelo'; renderEditor(); });
  $('#cmVoltar').addEventListener('click', fecharSheet);
  $('#cmTodos')?.addEventListener('click', () => {
    db.construcao = db.construcao || {};
    const pad = construcaoPadrao(), dif = {};
    Object.keys(cmTmp).forEach(k => { if (String(cmTmp[k]) !== String(pad[k])) dif[k] = cmTmp[k]; });
    const cat = TIPOS[cmTipo].cat, alvos = Object.keys(TIPOS).filter(k => TIPOS[k].cat === cat && (['caixa', 'cantoL', 'cama', 'mesa', 'painel', 'torre'].includes(kindDe(k)) || TIPOS[k].cm));
    const antes = {}; alvos.forEach(k => { antes[k] = db.construcao[k]; db.construcao[k] = {...dif}; });
    fecharSheet(); mudouCfg();
    toast(`Construção aplicada a ${plural(alvos.length, 'modelo')}`, () => { alvos.forEach(k => { if (antes[k]) db.construcao[k] = antes[k]; else delete db.construcao[k]; }); mudouCfg(); });
  });
  $('#cmSalvar')?.addEventListener('click', () => {
    db.construcao = db.construcao || {};
    const pad = construcaoPadrao(), dif = {};
    Object.keys(cmTmp).forEach(k => { if (String(cmTmp[k]) !== String(pad[k])) dif[k] = cmTmp[k]; });
    if (Object.keys(dif).length) db.construcao[cmTipo] = dif; else delete db.construcao[cmTipo];
    fecharSheet(); mudouCfg(); toast('Modelo de construção salvo. Vale para todos os módulos deste modelo.');
  });
}
function ilustracaoCM(k, v) {
  if (kindDe(cmTipo) === 'painel') { const il = ilustracaoPainelCM(k, v); if (il) return il; }
  if (k === 'posTopo') return ilustracaoTopo(v);
  if (k === 'reguasReforco') return ilustracaoRegua(v);
  if (k === 'filetamento') return ilustracaoFita(v);
  if (k === 'tipoFrente') return ilustracaoFrente(v);
  if (k === 'transpasse') return ilustracaoTranspasse();
  if (k === 'tipoLaterais') return ilustracaoLateral(v);
  if (k === 'posLateralRodape') return ilustracaoLatRodape(v);
  if (k === 'tipoPratL') return ilustracaoPratL(v);
  if (k === 'estruturaMesa') return ilustracaoMesa(v);
  if (k === 'distReguaTras') return ilustracaoMesa('dist');
  if (k === 'descTampoLat' || k === 'descTampoTras' || k === 'descTampoFrente') return `<svg viewBox="2 4 42 36" class="ilus" aria-hidden="true">${desenhoMesa({hl:'tampoAzul'})}${SETA_DESC[k]}</svg>`;
  if (k === 'rodapeCama') return ilustracaoRodapeCama(v === 'true');
  if (k === 'reguaFrontal') return ilustracaoReguaFrontal(v);
  if (k === 'acabRegua') return ilustracaoAcabRegua(v);
  if (k === 'posReguaFrontal') return ilustracaoPosRegua(v);
  if (k === 'folgaReguaTopo') return ilustracaoFolgaRegua();
  if (k === 'tipoDobCanto') return ilustracaoDobCanto(v);
  if (k === 'construcaoAvancos') return ilustracaoConstrCorrer(v);
  if (k === 'avancoLateral') return ilustracaoAvanco(v === 'avancada', 'lat');
  if (k === 'avancoBaseTopo') return ilustracaoAvanco(v === 'avancados', 'bt');
  if (k === 'tetoDiv') return ilustracaoTetoArm(v, 'div');
  if (k === 'comRodape') return ilustracaoComRodape(v === 'true');
  if (k === 'acabRodape') return ilustracaoAcabRodape(v);
  if (k === 'posTopoArm') return ilustracaoTetoArm(v, 'lat');
  if (k === 'maoAmiga') return ilustracaoMaoAmiga(v);
  if (k === 'fundoGaveta') return ilustracaoFundoGaveta(v);
  if (k === 'afastGaveta') return ilustracaoAfastGaveta();
  if (k === 'largMaoAmiga') return ilustracaoLargMao();
  if (k === 'fundoModulo') return ilustracaoFundo(v);
  if (k === 'configFundo') return ilustracaoConfigFundo(v);
  if (k === 'recuoVert' || k === 'recuoHoriz') return ilustracaoRecuo(k === 'recuoVert');
  if (k === 'opcaoReguaDiv') return ilustracaoReguaDiv(v);
  if (k !== 'posBase') return '';
  // caixa à direita e lupa no canto à esquerda; a peça horizontal fica em verde-água
  const baixo = v === 'baixo';
  const zoom = baixo
    ? '<path d="M40 74 L110 74 L110 92 L40 92 Z" fill="#9ED9D3" stroke="#3E6E6A"/><path d="M40 10 L58 10 L58 74 L40 74 Z" fill="#FFFFFF" stroke="#444"/>'
    : '<path d="M40 10 L58 10 L58 100 L40 100 Z" fill="#FFFFFF" stroke="#444"/><path d="M58 74 L110 74 L110 92 L58 92 Z" fill="#9ED9D3" stroke="#3E6E6A"/>';
  const baseCaixa = baixo
    ? '<path d="M128 96 L196 96 L214 84 L146 84 Z" fill="#9ED9D3" stroke="#3E6E6A"/><path d="M128 96 L128 102 L196 102 L196 96" fill="#9ED9D3" stroke="#3E6E6A"/>'
    : '<path d="M134 94 L190 94 L206 84 L150 84 Z" fill="#9ED9D3" stroke="#3E6E6A"/>';
  return `<svg viewBox="0 0 230 120" class="ilus" aria-hidden="true">
    <path d="M128 22 L146 10 L214 10 L196 22 Z" fill="#F2F2F2" stroke="#555"/>
    <path d="M128 22 L128 ${baixo ? 96 : 102} L134 ${baixo ? 96 : 102} L134 22 Z" fill="#FFFFFF" stroke="#555"/>
    <path d="M196 22 L214 10 L214 ${baixo ? 84 : 90} L196 ${baixo ? 96 : 102} Z" fill="#E9E9E9" stroke="#555"/>
    <path d="M190 22 L196 22 L196 ${baixo ? 96 : 102} L190 ${baixo ? 96 : 102} Z" fill="#FFFFFF" stroke="#555"/>
    ${baseCaixa}
    <circle cx="190" cy="100" r="7" fill="none" stroke="#3B3BE0"/>
    <clipPath id="lupab${v}"><circle cx="58" cy="58" r="46"/></clipPath>
    <circle cx="58" cy="58" r="46" fill="#FFFFFF" stroke="#333"/>
    <g clip-path="url(#lupab${v})">${zoom}</g>
    <path d="M90 92 Q130 120 184 104" fill="none" stroke="#3B3BE0" stroke-width="1.2"/>
  </svg>`;
}
function ilustracaoFrente(v) {
  // caixa com porta em verde-água; lupa mostrando o canto de cima
  const emb = v === 'embutir', T = '#A8E0DC', E = '#3E6E6A';
  const porta = emb
    ? `<path d="M136 26 L192 26 L192 100 L136 100 Z" fill="${T}" stroke="${E}"/>`
    : `<path d="M128 22 L198 22 L198 104 L128 104 Z" fill="${T}" stroke="${E}"/><path d="M198 22 L204 18 L204 100 L198 104 Z" fill="#7FC7C0" stroke="${E}"/>`;
  const zoom = emb
    ? '<path d="M30 30 L100 30 L100 48 L30 48 Z" fill="#F2F2F2" stroke="#555"/><path d="M30 48 L48 48 L48 120 L30 120 Z" fill="#FFFFFF" stroke="#555"/><path d="M52 52 L110 52 L110 120 L52 120 Z" fill="' + T + '" stroke="' + E + '"/>'
    : '<path d="M30 30 L100 30 L100 48 L30 48 Z" fill="#F2F2F2" stroke="#555"/><path d="M30 48 L48 48 L48 120 L30 120 Z" fill="#FFFFFF" stroke="#555"/><path d="M22 52 L110 52 L110 120 L22 120 Z" fill="' + T + '" stroke="' + E + '" opacity=".95"/>';
  return `<svg viewBox="0 0 230 124" class="ilus" aria-hidden="true">
    <path d="M128 22 L146 10 L214 10 L196 22 Z" fill="#F2F2F2" stroke="#555"/>
    <path d="M196 22 L214 10 L214 92 L196 104 Z" fill="#E9E9E9" stroke="#555"/>
    <path d="M128 22 L196 22 L196 104 L128 104 Z" fill="#FFFFFF" stroke="#555"/>
    ${porta}
    <path d="M186 60 L186 74" stroke="#555" stroke-width="2" stroke-linecap="round"/>
    <circle cx="132" cy="26" r="6" fill="none" stroke="#3B3BE0"/>
    <clipPath id="lf${v}"><circle cx="60" cy="72" r="44"/></clipPath>
    <circle cx="60" cy="72" r="44" fill="#FFFFFF" stroke="#333"/>
    <g clip-path="url(#lf${v})">${zoom}</g>
    <path d="M96 46 Q112 24 126 26" fill="none" stroke="#3B3BE0" stroke-width="1.2"/>
  </svg>`;
}
function ilustracaoFundo(v) {
  // canto da caixa visto de cima na lupa: lateral em branco, fundo com borda de madeira
  const T = '#A8E6E3', E = '#3E7E7A', M = '#D9B98C';
  const sem = v === 'sem';
  const caixa = `<path d="M128 24 L150 8 L150 92 L128 108 Z" fill="#F2F2F2" stroke="#555"/>
    ${sem ? '' : `<path d="M150 8 L206 8 L206 92 L150 92 Z" fill="${T}" stroke="${E}"/>`}
    <path d="M206 8 L226 22 L226 104 L206 92 Z" fill="#FAFAFA" stroke="#555"/>
    <path d="M128 108 L150 92 L206 92 L226 104" fill="none" stroke="#555"/>`;
  if (sem) return `<svg viewBox="0 0 240 124" class="ilus" aria-hidden="true"><g transform="translate(-50 4)">${caixa}</g></svg>`;
  let z = '';
  if (v === 'semRasgo') z = `<path d="M48 10 L66 10 L66 120 L48 120 Z" fill="#FFF" stroke="#444"/><path d="M66 34 L120 34 L120 40 L66 40 Z" fill="${M}" stroke="#8a6a44"/><path d="M66 40 L120 40 L120 120 L66 120 Z" fill="${T}" opacity=".5"/>`;
  if (v === 'rasgo') z = `<path d="M48 10 L66 10 L66 120 L48 120 Z" fill="#FFF" stroke="#444"/><path d="M58 33 L120 33 L120 41 L58 41 Z" fill="${M}" stroke="#8a6a44"/><path d="M66 41 L120 41 L120 120 L66 120 Z" fill="${T}" opacity=".5"/>`;
  if (v === 'rebaixoL') z = `<path d="M48 26 L58 26 L58 34 L66 34 L66 120 L48 120 Z" fill="#FFF" stroke="#444"/><path d="M58 26 L120 26 L120 34 L58 34 Z" fill="${M}" stroke="#8a6a44"/><path d="M66 34 L120 34 L120 120 L66 120 Z" fill="${T}" opacity=".5"/>`;
  if (v === 'externo') z = `<path d="M48 34 L66 34 L66 120 L48 120 Z" fill="#FFF" stroke="#444"/><path d="M40 26 L120 26 L120 34 L40 34 Z" fill="${M}" stroke="#8a6a44"/><path d="M66 34 L120 34 L120 120 L66 120 Z" fill="${T}" opacity=".5"/>`;
  return `<svg viewBox="0 0 240 124" class="ilus" aria-hidden="true">
    ${caixa}
    <circle cx="152" cy="10" r="6" fill="none" stroke="#3B3BE0"/>
    <clipPath id="lfu${v}"><circle cx="70" cy="72" r="44"/></clipPath>
    <circle cx="70" cy="72" r="44" fill="#FFFFFF" stroke="#333"/>
    <g clip-path="url(#lfu${v})"><g transform="translate(14 30)">${z}</g></g>
    <path d="M86 30 Q110 2 146 10" fill="none" stroke="#3B3BE0" stroke-width="1.2"/>
  </svg>`;
}
function ilustracaoConfigFundo(v) {
  // armário alto com o fundo em verde-água, dividido ou inteiro
  const T = '#A8E6E3', E = '#3E7E7A';
  let div = '';
  if (v === 'divDivisorias') div = `<path d="M115 14 L115 114" stroke="${E}" stroke-width="2"/>`;
  if (v === 'divDivPrat') div = `<path d="M115 14 L115 114 M90 48 L140 48 M90 80 L140 80" stroke="${E}" stroke-width="2"/>`;
  return `<svg viewBox="0 0 230 124" class="ilus" aria-hidden="true">
    <path d="M84 10 L96 4 L152 4 L140 10 Z" fill="#F4F4F4" stroke="#555"/>
    <path d="M84 10 L90 10 L90 118 L84 118 Z" fill="#EEE" stroke="#555"/>
    <path d="M90 14 L140 14 L140 114 L90 114 Z" fill="${T}" stroke="${E}"/>
    ${div}
    <path d="M140 10 L152 4 L152 112 L140 118 Z" fill="#E6E6E6" stroke="#555"/>
    <path d="M84 118 L140 118" stroke="#555"/>
  </svg>`;
}
function ilustracaoFundoGaveta(v) {
  // bandeja da gaveta à direita (fundo em verde-água) e lupa com o corte da lateral e do fundo
  const T = '#A8E6E3', E = '#3E7E7A', M = '#D9B98C';
  let z = '';
  if (v === 'rasgo') z = `<path d="M60 8 L74 8 L74 110 L60 110 Z" fill="${M}" stroke="#8a6a44"/><path d="M66 76 L130 76 L130 84 L66 84 Z" fill="${T}" stroke="${E}"/>`;
  if (v === 'semRasgo') z = `<path d="M60 8 L74 8 L74 110 L60 110 Z" fill="${M}" stroke="#8a6a44"/><path d="M74 76 L130 76 L130 84 L74 84 Z" fill="${T}" stroke="${E}"/><path d="M74 84 L84 84 L84 96 L74 96 Z" fill="#EEE" stroke="#777"/>`;
  if (v === 'externo') z = `<path d="M60 8 L74 8 L74 76 L60 76 Z" fill="${M}" stroke="#8a6a44"/><path d="M52 76 L130 76 L130 84 L52 84 Z" fill="${T}" stroke="${E}"/>`;
  if (v === 'rebaixoL') z = `<path d="M60 8 L74 8 L74 76 L68 76 L68 84 L60 84 Z" fill="${M}" stroke="#8a6a44"/><path d="M68 76 L130 76 L130 84 L68 84 Z" fill="${T}" stroke="${E}"/>`;
  return `<svg viewBox="0 0 230 124" class="ilus" aria-hidden="true">
    <path d="M110 70 L170 52 L222 76 L162 98 Z" fill="${T}" stroke="${E}"/>
    <path d="M110 70 L110 58 L170 40 L170 52 M170 40 L222 64 L222 76" fill="none" stroke="#666"/>
    <path d="M110 58 L162 84 L162 98 M162 84 L222 64" fill="none" stroke="#666"/>
    <path d="M162 84 L162 98" stroke="#8a6a44" stroke-width="3"/>
    <clipPath id="lfg${v}"><circle cx="66" cy="50" r="42"/></clipPath>
    <circle cx="66" cy="50" r="42" fill="#FFFFFF" stroke="#333"/>
    <g clip-path="url(#lfg${v})"><g transform="translate(-6 -20)">${z}</g></g>
    <path d="M98 76 Q122 98 156 92" fill="none" stroke="#3B3BE0" stroke-width="1.1"/>
  </svg>`;
}
function ilustracaoAfastGaveta() {
  const M = '#D9B98C';
  let gav = '';
  for (let i = 0; i < 4; i++) { const y = 18 + i * 20; gav += `<path d="M80 ${y + 8} L130 ${y} L170 ${y + 10} L120 ${y + 18} Z" fill="#FAFAFA" stroke="#555"/><path d="M80 ${y + 8} L80 ${y + 22} L120 ${y + 32} L120 ${y + 18} M120 ${y + 32} L170 ${y + 24} L170 ${y + 10}" fill="none" stroke="#555"/>`; }
  return `<svg viewBox="0 0 300 120" class="ilus" aria-hidden="true">
    <path d="M74 14 L130 4 L176 14 L176 102 L120 116 L74 106 Z" fill="none" stroke="#555"/>
    ${gav}
    <clipPath id="lag"><circle cx="196" cy="84" r="32"/></clipPath>
    <circle cx="196" cy="84" r="32" fill="#FFFFFF" stroke="#999"/>
    <g clip-path="url(#lag)">
      <path d="M180 50 L192 50 L192 106 L180 106 Z" fill="#F4F4F4" stroke="#555"/>
      <path d="M206 44 L212 44 L212 120 L206 120 Z" fill="${M}" stroke="#8a6a44"/>
      <path d="M170 100 L206 100" stroke="${M}" stroke-width="4"/>
      <path d="M192 96 L206 96 M195 93 L192 96 L195 99 M203 93 L206 96 L203 99" stroke="#3B4FE0" stroke-width="1.6" fill="none"/>
    </g>
    <path d="M160 100 Q166 116 176 106" fill="none" stroke="#666"/>
  </svg>`;
}
function ilustracaoMaoAmiga(v) {
  const T = '#A8E6E3', E = '#3E7E7A';
  if (v === 'sem') return `<svg viewBox="0 0 230 124" class="ilus" aria-hidden="true"><circle cx="115" cy="60" r="30" fill="none" stroke="#A9A9D8" stroke-width="7"/><path d="M95 40 L135 80" stroke="#A9A9D8" stroke-width="7" stroke-linecap="round"/></svg>`;
  // módulo visto de lado com as réguas atrás; seta para a parede com a régua parafusada
  return `<svg viewBox="0 0 230 124" class="ilus" aria-hidden="true">
    <path d="M60 14 L110 14 L110 20 L60 20 Z" fill="#F2F2F2" stroke="#555"/>
    <path d="M100 20 L110 20 L110 110 L100 114 Z" fill="#FFFFFF" stroke="#555"/>
    <path d="M86 20 L100 20 L100 114 L86 104 Z" fill="#EEE" stroke="#555"/>
    <path d="M70 104 L100 114 L84 120 L56 110 Z" fill="#F4F4F4" stroke="#555"/>
    <path d="M100 26 L112 22 L112 38 L100 42 Z M100 48 L112 44 L112 60 L100 64 Z" fill="${T}" stroke="${E}"/>
    <path d="M124 36 L146 36 M140 31 L146 36 L140 41" fill="none" stroke="#666" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M178 8 L178 120" stroke="#333" stroke-width="2"/>
    <path d="M166 26 L174 26 L174 52 L166 52 Z M166 76 L174 76 L174 102 L166 102 Z" fill="${T}" stroke="${E}"/>
    <path d="M174 26 L178 26 M174 102 L178 102" stroke="#333"/>
    <text x="194" y="64" font-family="Barlow, sans-serif" font-size="11" letter-spacing="3" fill="#666" transform="rotate(-90 194 64)" text-anchor="middle">PAREDE</text>
  </svg>`;
}
function ilustracaoLargMao() {
  const T = '#A8E6E3', E = '#3E7E7A';
  return `<svg viewBox="0 0 300 110" class="ilus" aria-hidden="true">
    <path d="M90 14 L104 6 L170 6 L156 14 Z" fill="#F2F2F2" stroke="#555"/>
    <path d="M90 14 L156 14 L156 96 L90 96 Z" fill="#FFFFFF" stroke="#555"/>
    <path d="M156 14 L170 6 L170 88 L156 96 Z" fill="#E9E9E9" stroke="#555"/>
    <path d="M96 22 L150 22 L150 90 L96 90 Z" fill="none" stroke="#999"/>
    <path d="M100 28 L146 26 L146 36 L100 38 Z" fill="${T}" stroke="${E}"/>
    <clipPath id="llm"><circle cx="180" cy="74" r="32"/></clipPath>
    <circle cx="180" cy="74" r="32" fill="#FFFFFF" stroke="#999"/>
    <g clip-path="url(#llm)">
      <path d="M150 62 L192 58 L192 82 L150 86 Z" fill="${T}" stroke="${E}"/>
      <path d="M192 40 L200 40 L200 120 L192 120 Z" fill="#D9B98C" stroke="#8a6a44"/>
      <path d="M208 58 L208 82 M204 62 L208 58 L212 62 M204 78 L208 82 L212 78" fill="none" stroke="#3B4FE0" stroke-width="1.8"/>
      <path d="M192 58 L212 58 M192 82 L212 82" stroke="#3B4FE0" stroke-dasharray="2 2"/>
    </g>
    <path d="M150 20 Q166 22 168 44" fill="none" stroke="#666"/>
  </svg>`;
}
function ilustracaoComRodape(com) {
  const T = '#A8E6E3', E = '#3E7E7A';
  const zoom = com
    ? `<path d="M40 0 L58 0 L58 76 L40 76 Z" fill="#FFF" stroke="#444"/><path d="M40 76 L130 76 L130 82 L40 82 Z" fill="#F2F2F2" stroke="#555"/><path d="M46 82 L130 82 L130 104 L46 104 Z" fill="${T}" stroke="${E}"/><path d="M0 104 L130 104" stroke="#888" stroke-dasharray="3 2"/>`
    : `<path d="M40 0 L58 0 L58 104 L40 104 Z" fill="#FFF" stroke="#444"/><path d="M58 86 L130 86 L130 92 L58 92 Z" fill="#F2F2F2" stroke="#555"/><path d="M0 104 L130 104" stroke="#888" stroke-dasharray="3 2"/>`;
  return `<svg viewBox="0 0 230 124" class="ilus" aria-hidden="true">
    <path d="M148 10 L162 2 L214 2 L200 10 Z" fill="#F4F4F4" stroke="#555"/>
    <path d="M148 10 L200 10 L200 ${com ? 104 : 116} L148 ${com ? 104 : 116} Z" fill="#FFFFFF" stroke="#555"/>
    <path d="M200 10 L214 2 L214 ${com ? 96 : 108} L200 ${com ? 104 : 116} Z" fill="#E6E6E6" stroke="#555"/>
    <path d="M174 10 L174 ${com ? 104 : 116} M148 40 L200 40 M148 72 L200 72" stroke="#999"/>
    ${com ? `<path d="M150 104 L200 104 L200 116 L150 116 Z" fill="${T}" stroke="${E}"/><path d="M200 104 L212 97 L212 109 L200 116 Z" fill="${T}" stroke="${E}" opacity=".8"/>` : ''}
    <clipPath id="lcr${com}"><circle cx="62" cy="58" r="44"/></clipPath>
    <circle cx="62" cy="58" r="44" fill="#FFFFFF" stroke="#333"/>
    <g clip-path="url(#lcr${com})"><g transform="translate(4 -10)">${zoom}</g></g>
    <path d="M90 92 Q120 124 150 112" fill="none" stroke="#3B3BE0" stroke-width="1.2"/>
  </svg>`;
}
function ilustracaoAcabRodape(v) {
  // estrutura do rodapé em perspectiva oblíqua; as peças de acabamento em verde-limão
  const V = '#C8F03C', E = '#6E8A12', G = '#ECECEC', H = 9, w = 7;
  const fr = v !== 'nenhum', lad = v === 'todos';
  // tábua entre dois pontos do plano (x, y) com espessura w para trás e altura H para baixo
  const tabua = (x1, y1, x2, y2, on, dx = 4, dy = -4) => {
    const c = on ? V : G, e = on ? E : '#777';
    return `<path d="M${x1} ${y1} L${x2} ${y2} L${x2 + dx} ${y2 + dy} L${x1 + dx} ${y1 + dy} Z" fill="${c}" stroke="${e}"/>
      <path d="M${x1} ${y1} L${x2} ${y2} L${x2} ${y2 + H} L${x1} ${y1 + H} Z" fill="${c}" stroke="${e}" opacity=".9"/>`;
  };
  return `<svg viewBox="0 0 230 124" class="ilus" aria-hidden="true">
    ${tabua(72, 44, 206, 44, false)}
    ${tabua(78, 92, 118, 48, false, 6, 0)}${tabua(126, 92, 166, 48, false, 6, 0)}
    ${tabua(168, 92, 206, 50, lad, 6, 0)}
    ${tabua(30, 92, 70, 48, lad, 6, 0)}
    ${tabua(30, 92, 174, 92, fr)}
  </svg>`;
}
function ilustracaoTetoArm(v, modo) {
  // armário largo com divisórias e o teto em verde-água
  const T = '#A8E6E3', E = '#3E7E7A';
  const x0 = modo === 'div' ? 70 : 54, cx = x0 + 45;
  let topo = `<path d="M${x0} 26 L${x0 + 24} 12 L${x0 + 114} 12 L${x0 + 90} 26 Z" fill="${T}" stroke="${E}"/><path d="M${x0} 26 L${x0 + 90} 26 L${x0 + 90} 31 L${x0} 31 Z" fill="${T}" stroke="${E}"/>`;
  if (modo === 'div' && v === 'entre') topo += `<path d="M${cx} 31 L${cx} 26 L${cx + 24} 12" fill="none" stroke="${E}" stroke-width="1.6"/>`;
  const corpo = `<path d="M${x0} 31 L${x0 + 90} 31 L${x0 + 90} 118 L${x0} 118 Z" fill="#F7F7F7" stroke="#555"/>
    <path d="M${x0 + 90} 31 L${x0 + 90} 26 L${x0 + 114} 12 L${x0 + 114} 104 L${x0 + 90} 118 Z" fill="#E6E6E6" stroke="#555"/>
    <path d="M${x0 + 6} 31 L${x0 + 6} 118 M${x0 + 30} 31 L${x0 + 30} 118 M${x0 + 60} 31 L${x0 + 60} 118 M${x0 + 84} 31 L${x0 + 84} 118" stroke="#AAA"/>`;
  if (modo === 'div') return `<svg viewBox="0 0 230 124" class="ilus" aria-hidden="true">${corpo}${topo}</svg>`;
  const cima = v === 'cima';
  const zoom = cima
    ? `<path d="M0 30 L130 30 L130 48 L0 48 Z" fill="${T}" stroke="${E}"/><path d="M40 48 L58 48 L58 130 L40 130 Z" fill="#FFF" stroke="#444"/>`
    : `<path d="M40 20 L58 20 L58 130 L40 130 Z" fill="#FFF" stroke="#444"/><path d="M0 30 L40 30 L40 48 L0 48 Z" fill="${T}" stroke="${E}"/>`;
  return `<svg viewBox="0 0 230 124" class="ilus" aria-hidden="true">${corpo}${topo}
    <clipPath id="lta${v}"><circle cx="170" cy="74" r="40"/></clipPath>
    <circle cx="170" cy="74" r="40" fill="#FFFFFF" stroke="#333"/>
    <g clip-path="url(#lta${v})"><g transform="translate(120 24)">${zoom}</g></g>
    <path d="M136 56 Q96 30 ${x0 + 86} 32" fill="none" stroke="#3B3BE0" stroke-width="1.2"/>
  </svg>`;
}
function ilustracaoConstrCorrer(v) {
  const L = '#B9C3E6', E = '#5A6AA8', G = '#BFE3C2', EG = '#4E8F57', mod = v === 'modular';
  const caixa = (x, c, e) => `<path d="M${x} 20 L${x + 12} 12 L${x + 46} 12 L${x + 34} 20 Z" fill="${c}" stroke="${e}"/><path d="M${x} 20 L${x + 34} 20 L${x + 34} 110 L${x} 110 Z" fill="${c}" stroke="${e}" opacity=".85"/><path d="M${x + 34} 20 L${x + 46} 12 L${x + 46} 102 L${x + 34} 110 Z" fill="${c}" stroke="${e}"/><path d="M${x + 4} 48 L${x + 30} 48 M${x + 4} 80 L${x + 30} 80" stroke="${e}"/>`;
  const portas = mod
    ? '<rect x="146" y="14" width="30" height="96" fill="#F0F0F0" stroke="#777"/><rect x="182" y="14" width="30" height="96" fill="#F0F0F0" stroke="#777"/><circle cx="179" cy="44" r="6" fill="#fff" stroke="#3B4FE0"/><path d="M176 44h6M179 41v6" stroke="#3B4FE0"/>'
    : '<rect x="146" y="14" width="66" height="96" fill="#F0F0F0" stroke="#777"/><path d="M179 14v96M146 62h66" stroke="#999"/>';
  return `<svg viewBox="0 0 230 124" class="ilus" aria-hidden="true">${mod ? caixa(30, L, E) + caixa(76, G, EG) : caixa(56, L, E)}${portas}</svg>`;
}
function ilustracaoAvanco(av, modo) {
  // armário com a peça destacada (lateral em verde-limão ou base/teto em verde-água) e lupa vista de cima mostrando o avanço
  const V = modo === 'lat' ? '#E6F05A' : '#A8E6E3', E = modo === 'lat' ? '#8A9A10' : '#3E7E7A', M = '#E0B860';
  const zoom = modo === 'lat'
    ? (av ? `<path d="M30 60 L110 60 L110 78 L30 78 Z" fill="#EEE" stroke="#777"/><path d="M30 30 L48 30 L48 100 L30 100 Z" fill="${V}" stroke="${E}"/><path d="M70 70 L90 70 M84 65 L90 70 L84 75" stroke="#3B4FE0" stroke-width="2.4" fill="none"/>`
          : `<path d="M30 46 L110 46 L110 64 L30 64 Z" fill="#EEE" stroke="#777"/><path d="M30 60 L48 60 L48 110 L30 110 Z" fill="${V}" stroke="${E}"/><path d="M90 76 L70 76 M76 71 L70 76 L76 81" stroke="#3B4FE0" stroke-width="2.4" fill="none"/>`)
    : (av ? `<path d="M10 40 L110 40 L110 56 L10 56 Z" fill="${V}" stroke="${E}"/><path d="M60 56 L76 56 L76 110 L60 110 Z" fill="#EEE" stroke="#777"/><path d="M84 80 L104 80 M98 75 L104 80 L98 85" stroke="#888" stroke-width="2.4" fill="none"/>`
          : `<path d="M10 40 L72 40 L72 56 L10 56 Z" fill="${M}" stroke="#9A7A2A"/><path d="M72 40 L110 40 L110 56 L72 56 Z" fill="#EEE" stroke="#777"/><path d="M60 56 L76 56 L76 110 L60 110 Z" fill="#EEE" stroke="#777"/><path d="M50 80 L30 80 M36 75 L30 80 L36 85" stroke="#888" stroke-width="2.4" fill="none"/>`);
  const lado = modo === 'lat' ? `<path d="M196 18 L210 10 L210 98 L196 106 Z" fill="${V}" stroke="${E}"/><path d="M140 18 L146 18 L146 106 L140 106 Z" fill="${V}" stroke="${E}"/>`
    : `<path d="M140 18 L154 10 L210 10 L196 18 Z" fill="${V}" stroke="${E}"/><path d="M140 104 L196 104 L196 108 L140 108 Z" fill="${V}" stroke="${E}"/>`;
  return `<svg viewBox="0 0 230 124" class="ilus" aria-hidden="true">
    <path d="M140 18 L196 18 L196 106 L140 106 Z" fill="#FAFAFA" stroke="#666"/>
    <path d="M196 18 L210 10 L210 98 L196 106 Z" fill="#EEE" stroke="#666"/>
    <path d="M168 18 L168 106 M140 50 L196 50 M140 78 L196 78" stroke="#999"/>
    ${lado}
    <clipPath id="lav${modo}${av}"><circle cx="70" cy="64" r="42"/></clipPath>
    <circle cx="70" cy="64" r="42" fill="#FFFFFF" stroke="#333"/>
    <g clip-path="url(#lav${modo}${av})"><g transform="translate(${modo === 'lat' ? 24 : 0} 0)">${zoom}</g></g>
    <path d="M104 40 Q124 10 150 16" fill="none" stroke="#3B3BE0" stroke-width="1.2"/>
  </svg>`;
}
function ilustracaoDobCanto(v) {
  // canto reto visto em perspectiva: painel do vizinho em pé, porta e o detalhe da dobradiça
  const T = '#A8E6E3', E = '#3E7E7A', s90 = v === '90';
  const dob = (x, y) => `<g transform="translate(${x} ${y})"><rect x="0" y="0" width="22" height="12" rx="3" fill="#B8B8B8" stroke="#555"/><circle cx="6" cy="6" r="4" fill="#DDD" stroke="#555"/><path d="M12 3h8M12 9h8" stroke="#555"/></g>`;
  return `<svg viewBox="0 0 230 124" class="ilus" aria-hidden="true">
    <path d="M40 100 L120 76 L200 92 L120 118 Z" fill="#F3F3F3" stroke="#777"/>
    <path d="M90 10 L120 30 L120 110 L90 90 Z" fill="#EDEDED" stroke="#777"/>
    <path d="M120 30 L196 52 L196 100 L120 76" fill="none" stroke="#999"/>
    ${s90 ? '' : `<path d="M116 30 L124 32 L124 106 L116 104 Z" fill="${T}" stroke="${E}"/>`}
    <path d="M${s90 ? 120 : 124} ${s90 ? 40 : 46} l0 8 M${s90 ? 120 : 124} ${s90 ? 84 : 86} l0 8" stroke="#555" stroke-width="3"/>
    <circle cx="188" cy="52" r="34" fill="#FFF" stroke="#333"/>
    ${s90 ? `<path d="M168 66 q8 -24 30 -20 v10 q-16 -2 -22 14 z" fill="#C8C8C8" stroke="#555"/><text x="174" y="34" font-size="15" font-weight="700" fill="#33415F">90°</text>` : dob(172, 36) + dob(176, 56)}
  </svg>`;
}
function ilustracaoReguaFrontal(v) {
  // caixa aberta com a régua em verde-água e lupa mostrando o corte no canto da frente
  const T = '#A8E6E3', E = '#3E7E7A';
  const corte = {
    deitada:`<path d="M40 40 L58 40 L58 120 L40 120 Z" fill="#FFF" stroke="#555"/><path d="M58 40 L120 40 L120 56 L58 56 Z" fill="${T}" stroke="${E}"/>`,
    emPe:`<path d="M40 40 L58 40 L58 120 L40 120 Z" fill="#FFF" stroke="#555"/><path d="M58 40 L74 40 L74 104 L58 104 Z" fill="${T}" stroke="${E}"/>`,
    emPeFora:`<path d="M56 40 L74 40 L74 120 L56 120 Z" fill="#FFF" stroke="#555"/><path d="M38 40 L56 40 L56 104 L38 104 Z" fill="${T}" stroke="${E}"/>`,
    J:`<path d="M40 40 L58 40 L58 120 L40 120 Z" fill="#FFF" stroke="#555"/><path d="M58 40 L74 40 L74 92 L100 92 L100 104 L58 104 Z" fill="${T}" stroke="${E}"/>`,
    inteiro:`<path d="M40 56 L58 56 L58 120 L40 120 Z" fill="#FFF" stroke="#555"/><path d="M30 40 L120 40 L120 56 L30 56 Z" fill="${T}" stroke="${E}"/>`}[v] || '';
  const topo = v === 'inteiro' ? `<path d="M146 22 L176 6 L222 18 L192 34 Z" fill="${T}" stroke="${E}"/>` : `<path d="M146 22 L176 6 L222 18 L192 34 Z" fill="none" stroke="#666"/><path d="M146 22 L192 34 L192 40 L146 28 Z" fill="${T}" stroke="${E}"/>`;
  return `<svg viewBox="0 0 230 124" class="ilus" aria-hidden="true">
    <path d="M146 22 L192 34 L192 112 L146 100 Z" fill="#F7F7F7" stroke="#666"/><path d="M192 34 L222 18 L222 96 L192 112 Z" fill="#E6E6E6" stroke="#666"/>${topo}
    <clipPath id="lrg${v}"><circle cx="70" cy="62" r="44"/></clipPath>
    <circle cx="70" cy="62" r="44" fill="#FFF" stroke="#333"/><g clip-path="url(#lrg${v})"><g transform="translate(6 -6)">${corte}</g></g>
  </svg>`;
}
function ilustracaoPosRegua(v) {
  const T = '#A8E6E3', E = '#3E7E7A', cima = v === 'cima';
  const zoom = cima
    ? `<path d="M46 56 L64 56 L64 120 L46 120 Z" fill="#FFF" stroke="#555"/><path d="M40 40 L120 40 L120 56 L40 56 Z" fill="${T}" stroke="${E}"/>`
    : `<path d="M46 40 L64 40 L64 120 L46 120 Z" fill="#FFF" stroke="#555"/><path d="M64 40 L120 40 L120 56 L64 56 Z" fill="${T}" stroke="${E}"/>`;
  return `<svg viewBox="0 0 230 124" class="ilus" aria-hidden="true">
    <path d="M146 30 L176 12 L222 24 L192 42 Z" fill="none" stroke="#666"/>
    <path d="M146 30 L192 42 L192 112 L146 100 Z" fill="#F7F7F7" stroke="#666"/><path d="M192 42 L222 24 L222 94 L192 112 Z" fill="#E6E6E6" stroke="#666"/>
    <path d="M${cima ? 146 : 150} 30 L${cima ? 192 : 188} ${cima ? 42 : 41} L${cima ? 192 : 188} ${cima ? 48 : 47} L${cima ? 146 : 150} 36 Z" fill="${T}" stroke="${E}"/>
    <clipPath id="lpr${v}"><circle cx="70" cy="64" r="44"/></clipPath>
    <circle cx="70" cy="64" r="44" fill="#FFF" stroke="#333"/><g clip-path="url(#lpr${v})">${zoom}</g>
  </svg>`;
}
function ilustracaoAcabRegua(v) {
  const T = '#A8E6E3', E = '#3E7E7A';
  return `<svg viewBox="0 0 230 124" class="ilus" aria-hidden="true">
    <path d="M60 30 L110 10 L190 26 L140 46 Z" fill="none" stroke="#666"/>
    <path d="M60 30 L140 46 L140 118 L60 102 Z" fill="#F4F4F4" stroke="#666"/><path d="M140 46 L190 26 L190 98 L140 118 Z" fill="#E4E4E4" stroke="#666"/>
    <path d="M60 30 L140 46 L140 54 L60 38 Z" fill="${T}" stroke="${E}"/>
    ${v === 'L' ? `<path d="M140 46 L190 26 L180 22 L130 42 Z" fill="none"/><path d="M60 30 L70 26 L150 42 L140 46 Z" fill="${T}" stroke="${E}"/>` : ''}
  </svg>`;
}
function ilustracaoFolgaRegua() {
  const T = '#A8E6E3', E = '#3E7E7A';
  return `<svg viewBox="0 0 260 124" class="ilus" aria-hidden="true">
    <path d="M60 22 L110 8 L170 20 L120 34 Z" fill="none" stroke="#666"/>
    <path d="M60 22 L120 34 L120 116 L60 104 Z" fill="#F7F7F7" stroke="#666"/><path d="M120 34 L170 20 L170 102 L120 116 Z" fill="#E6E6E6" stroke="#666"/>
    <path d="M60 22 L120 34 L120 40 L60 28 Z" fill="${T}" stroke="${E}"/><path d="M62 34 L118 46" stroke="#3B4FE0"/>
    <clipPath id="lfrg"><circle cx="190" cy="70" r="40"/></clipPath><circle cx="190" cy="70" r="40" fill="#FFF" stroke="#333"/>
    <g clip-path="url(#lfrg)"><path d="M176 40 L236 40 L236 66 L176 66 Z" fill="${T}" stroke="${E}"/><path d="M174 74 L190 74 L190 120 L174 120 Z" fill="#FFF" stroke="#555"/></g>
    <path d="M166 46 L166 72 M162 50 L166 46 L170 50 M162 68 L166 72 L170 68" stroke="#3B4FE0" stroke-width="2" fill="none"/>
  </svg>`;
}
function ilustracaoRodapeCama(com) {
  // caixa da cama em perspectiva; com rodapé, a faixa recuada em verde-água embaixo
  const T = '#A8E6E3', E = '#3E7E7A', dy = com ? -10 : 0;
  return `<svg viewBox="0 0 230 124" class="ilus" aria-hidden="true">
    ${com ? `<path d="M58 70 L134 92 L134 108 L58 86 Z" fill="${T}" stroke="${E}"/><path d="M134 92 L184 75 L184 91 L134 108 Z" fill="${T}" stroke="${E}" opacity=".85"/>` : ''}
    <g transform="translate(0 ${dy})">
      <path d="M46 34 L104 14 L196 40 L138 60 Z" fill="#F2F2F2" stroke="#666"/>
      <path d="M52 35 L104 18 L190 41 L138 58 Z" fill="#FAFAFA" stroke="#999"/>
      <path d="M78 26 L164 50" stroke="#BBB"/>
      <path d="M46 34 L138 60 L138 104 L46 78 Z" fill="#F4F4F4" stroke="#666"/>
      <path d="M138 60 L196 40 L196 84 L138 104 Z" fill="#E4E4E4" stroke="#666"/>
    </g>
  </svg>`;
}
function desenhoMesa(o = {}) {
  // mesa reta em isométrico; hl destaca a peça: tampo, regua, lat (verde-limão) ou tampoAzul (verde-água)
  const V = '#D4EE3A', A = '#A8E6E3', hl = o.hl, cor = k => hl === k ? V : '#FFFFFF';
  const tTop = hl === 'tampo' ? V : hl === 'tampoAzul' ? A : '#FFFFFF', tEdge = hl === 'tampo' ? '#B9D22E' : hl === 'tampoAzul' ? '#7FCFCB' : '#EDEDED';
  const regua = `<path d="M16 12.5 L37 17.5 L37 30 L16 25 Z" fill="${cor('regua')}" stroke="#666" stroke-width=".8"/>`;
  const lat = (x1, y1, x2, y2, hh) => `<path d="M${x1} ${y1} L${x2} ${y2} L${x2} ${y2 + hh} L${x1} ${y1 + hh} Z" fill="${cor('lat')}" stroke="#666" stroke-width=".8"/>`;
  const tampo = `<path d="M4 15 L15 9 L40 15 L29 21 Z" fill="${tTop}" stroke="#555" stroke-width=".9"/><path d="M4 15 L4 17.4 L29 23.4 L29 21 Z M29 21 L40 15 L40 17.4 L29 23.4 Z" fill="${tEdge}" stroke="#555" stroke-width=".9"/>`;
  return regua + lat(5.5, 17.5, 14.5, 12.5, 16) + lat(28.5, 22.5, 38, 17.3, 15.5) + tampo;
}
const SETA_DESC = {
  descTampoLat:'<path d="M38 9 L33 12 M6 22 L10 19" stroke="#2F6FD6" stroke-width="1.3"/><path d="M33 12 l2.2 .1 M33 12 l.9 -2 M10 19 l-2.2 .1 M10 19 l-.9 2" stroke="#2F6FD6" stroke-width="1.1"/>',
  descTampoTras:'<path d="M18 6 L23 9" stroke="#2F6FD6" stroke-width="1.3"/><path d="M23 9 l-2.3 -.1 M23 9 l-1 -1.9" stroke="#2F6FD6" stroke-width="1.1"/>',
  descTampoFrente:'<path d="M26 26 L21 23" stroke="#2F6FD6" stroke-width="1.3"/><path d="M21 23 l2.3 .1 M21 23 l1 1.9" stroke="#2F6FD6" stroke-width="1.1"/>',
};
function desenhoPainel(o = {}) {
  // painel em leve perspectiva; o.ripas, o.div e o.hl (painel, arm) controlam o desenho
  const V = '#D4EE3A', A = '#A8E6E3', fP = o.hl === 'painel' ? V : '#FFFFFF';
  const arm = o.arm ? `<path d="M7 11 L37 7 L37 33 L8 37 Z" fill="none" stroke="${o.hl === 'arm' ? '#9CC21E' : '#3E9C97'}" stroke-width="3.2"/>` : '';
  const lin = (o.ripas || []).map(x => `<path d="M${x} ${11 - (x - 7) * 0.133} L${x + 0.3} ${37 - (x - 7) * 0.133}" stroke="${o.corLin || '#777'}" stroke-width="${o.lw || 0.8}"/>`).join('');
  return `${arm}<path d="M8 12 L36 8 L36 32 L9 36 Z" fill="${fP}" stroke="#555" stroke-width=".9"/>${lin}${o.extra || ''}`;
}
const ICO_PAINEL = (() => {
  const s = d => `<svg viewBox="0 0 44 44" aria-hidden="true">${desenhoPainel(d)}</svg>`;
  return {
    pnExtrem:s({ripas:[13, 21, 29], extra:'<path d="M8.5 12 L9.5 36" stroke="#C9E43A" stroke-width="2.4"/>'}),
    pnArmacao:s({arm:true, extra:'<path d="M10 18 L34 15 M10 27 L34 24" stroke="#3E9C97" stroke-width="2"/>'}),
    pnMaoAmiga:s({extra:'<path d="M11 16 L33 13 M11 28 L33 25" stroke="#2F6FD6" stroke-width="2.2"/>'}),
    pnPosArm:'<svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="18" cy="20" r="13" fill="#FFF" stroke="#999"/><path d="M12 12 L22 9 L22 31 L12 34 Z" fill="#FFF" stroke="#555"/><path d="M10 13 L12 12 L12 34 L10 35 Z" fill="#A8E6E3" stroke="#3E9C97"/><path d="M30 28 L40 25 L40 36 L30 39 Z" fill="#F2F2F2" stroke="#888"/></svg>',
    pnVeio:s({ripas:[], extra:'<path d="M12 18 L28 16 M12 26 L28 24" stroke="#2F6FD6" stroke-width="1.4"/><path d="M28 16 l-2.6 -1.4 M28 16 l-2.2 1.8 M28 24 l-2.6 -1.4 M28 24 l-2.2 1.8" stroke="#2F6FD6" stroke-width="1.2"/>'}),
    pnFechamento:s({arm:true}),
    pnDivisao:s({}),
    pnCavilha:s({ripas:[16, 26], extra:'<circle cx="21" cy="16" r="1.4" fill="#8a6a44"/><circle cx="21" cy="28" r="1.4" fill="#8a6a44"/><circle cx="31" cy="14.6" r="1.4" fill="#8a6a44"/><circle cx="31" cy="26.6" r="1.4" fill="#8a6a44"/>'}),
    pnEspArm:s({arm:true, hl:'arm'}),
    pnEspPainel:s({hl:'painel'}),
    pnEspRipas:s({ripas:[12, 17, 22, 27, 32], hl:'painel', lw:1.1}),
  };
})();
function ilustracaoPainelCM(k, v) {
  const svg = d => `<svg viewBox="-20 4 84 36" class="ilus" aria-hidden="true">${d}</svg>`;
  const rip = [15, 22, 29];
  if (k === 'extremEsq') return svg(desenhoPainel({ripas:rip, extra:v === 'friso' ? '<path d="M8.5 12 L9.5 36" stroke="#C9E43A" stroke-width="2.4"/><path d="M17 15 L11 13" stroke="#3B3BE0" stroke-width="1.4"/>' : '<path d="M17 15 L11 13" stroke="#3B3BE0" stroke-width="1.4"/>'}));
  if (k === 'extremDir') return svg(desenhoPainel({ripas:rip, extra:v === 'friso' ? '<path d="M35.6 8 L35.6 32" stroke="#C9E43A" stroke-width="2.4"/><path d="M28 12 L34 10" stroke="#3B3BE0" stroke-width="1.4"/>' : '<path d="M28 12 L34 10" stroke="#3B3BE0" stroke-width="1.4"/>'}));
  if (k === 'tipoArmacao') return svg(v === 'sem' ? desenhoPainel({}) : desenhoPainel({arm:true, extra:v === 'caixa' ? '<path d="M11 15 L33 12 L33 17 L11 20 Z M11 28 L33 25 L33 30 L11 33 Z" fill="#A8E6E3" stroke="#3E9C97" stroke-width=".8"/>' : '<path d="M11 17 L33 14 M11 21 L33 18 M11 27 L33 24" stroke="#3E9C97" stroke-width="1.4"/>'}));
  if (k === 'maoAmiga') return svg(v === 'com' ? desenhoPainel({extra:'<path d="M11 16 L33 13 M11 28 L33 25" stroke="#2F6FD6" stroke-width="2.4"/>'}) : desenhoPainel({}));
  if (k === 'sentidoVeio') return svg(desenhoPainel({extra:v === 'vertical' ? '<path d="M16 30 L16 18 M26 29 L26 17" stroke="#2F6FD6" stroke-width="1.4"/><path d="M16 18 l-1.6 2.4 M16 18 l1.6 2.4 M26 17 l-1.6 2.4 M26 17 l1.6 2.4" stroke="#2F6FD6" stroke-width="1.2"/>' : '<path d="M13 19 L27 17 M13 27 L27 25" stroke="#2F6FD6" stroke-width="1.4"/><path d="M27 17 l-2.6 -1.4 M27 17 l-2.2 1.8 M27 25 l-2.6 -1.4 M27 25 l-2.2 1.8" stroke="#2F6FD6" stroke-width="1.2"/>'}));
  if (k === 'fechamentoArm') { const c = '#3E9C97'; return svg(desenhoPainel({extra:`<path d="M8 12 L8.6 36 M36 8 L36 32" stroke="${c}" stroke-width="3"/>${v !== 'baixo' ? `<path d="M8 12 L36 8" stroke="${c}" stroke-width="3"/>` : ''}${v !== 'cima' ? `<path d="M9 36 L36 32" stroke="${c}" stroke-width="3"/>` : ''}`})); }
  if (k === 'divisaoPainel') return svg(desenhoPainel(v === '600' ? {ripas:[17, 26], corLin:'#3B3BE0', lw:0.9} : {}));
  if (k === 'posArmEsq' || k === 'posArmDir' || k === 'posArmTopo') {
    const dx = v === 'dentro' ? 3 : v === 'fora' ? -3 : 0;
    return svg(`<circle cx="22" cy="20" r="15" fill="#FFF" stroke="#999"/><path d="M16 9 L28 6 L28 32 L16 35 Z" fill="#FFF" stroke="#555"/><path d="M${14 + dx} ${10 - dx * 0.25} L${16 + dx} ${9.5 - dx * 0.25} L${16 + dx} ${35.5 - dx * 0.25} L${14 + dx} ${36 - dx * 0.25} Z" fill="#A8E6E3" stroke="#3B4FE0" stroke-width=".9"/><path d="M40 26 L52 23 L52 35 L40 38 Z" fill="#F2F2F2" stroke="#888"/><circle cx="38" cy="30" r="2" fill="none" stroke="#3B4FE0"/>`);
  }
  return '';
}
const ICO_MESA = (() => {
  const s = (d, extra = '') => `<svg viewBox="0 0 44 44" aria-hidden="true">${desenhoMesa(d)}${extra}</svg>`;
  return {
    mesaEstrutura:s({}),
    mesaMedidas:s({hl:'tampoAzul'}, '<path d="M38 9 L33 12 M6 22 L10 19" stroke="#2F6FD6" stroke-width="1.3"/>'),
    mesaDistRegua:s({hl:'regua'}, '<path d="M17 32 L24 29" stroke="#2F6FD6" stroke-width="1.3"/><path d="M17 32 l2.4 -.2 M17 32 l1.2 -2" stroke="#2F6FD6" stroke-width="1.1" fill="none"/>'),
    mesaEspTampo:s({hl:'tampo'}),
    mesaEspRegua:s({hl:'regua'}),
    mesaEspExterna:s({hl:'lat'}),
  };
})();
function ilustracaoMesa(v) {
  const T = '#A8E6E3', E = '#3E7E7A';
  const tampo = `<path d="M50 30 L120 12 L196 34 L126 52 Z" fill="${v === 'dobrada' ? T : '#F4F4F4'}" stroke="${v === 'dobrada' ? E : '#666'}"/><path d="M50 30 L126 52 L126 58 L50 36 Z" fill="${v === 'dobrada' ? T : '#E8E8E8'}" stroke="${v === 'dobrada' ? E : '#666'}"/><path d="M126 52 L196 34 L196 40 L126 58 Z" fill="${v === 'dobrada' ? T : '#DDD'}" stroke="${v === 'dobrada' ? E : '#666'}"/>`;
  const lat = (x, y) => `<path d="M${x} ${y} L${x + 8} ${y + 2} L${x + 8} ${y + 62} L${x} ${y + 60} Z" fill="${v === 'dobrada' ? T : '#F0F0F0'}" stroke="${v === 'dobrada' ? E : '#666'}"/>`;
  const eng = v === 'engrossada' ? `<path d="M50 36 L126 58 M126 58 L196 40" stroke="${E}" stroke-width="5" opacity=".8"/><path d="M54 40 L54 98 M190 44 L190 100" stroke="${E}" stroke-width="5" opacity=".8"/>` : '';
  const regua = `<path d="M70 ${v === 'dist' ? 30 : 34} L180 ${v === 'dist' ? 2 : 6}" fill="none"/><path d="M76 34 L184 4 L184 30 L76 60 Z" fill="#EEE" stroke="#777" opacity=".9"/>`;
  const dist = v === 'dist' ? `<clipPath id="lmd"><circle cx="58" cy="78" r="36"/></clipPath><circle cx="58" cy="78" r="36" fill="#FFF" stroke="#333"/><g clip-path="url(#lmd)"><path d="M20 56 L96 56 L96 64 L20 64 Z" fill="#EEE" stroke="#666"/><path d="M60 64 L68 64 L68 116 L60 116 Z" fill="${T}" stroke="${E}"/><path d="M68 74 L94 74 M68 70 L68 78 M94 70 L94 78" stroke="#3B4FE0" stroke-width="1.6"/></g>` : '';
  return `<svg viewBox="0 0 230 124" class="ilus" aria-hidden="true">${regua}${lat(50, 36)}${lat(186, 40)}${tampo}${eng}${dist}</svg>`;
}
function ilustracaoPratL(v) {
  // armário em L aberto, visto de cima e de frente; a prateleira em verde-água (e verde-limão na segunda peça, quando repartida)
  const T = '#A8E6E3', E = '#3E7E7A', V = '#C8F03C', EV = '#6E8A12', rep = v === 'repartida';
  return `<svg viewBox="0 0 230 124" class="ilus" aria-hidden="true">
    <path d="M40 30 L130 12 L196 30 L196 92 L150 104 L150 78 L120 70 L40 86 Z" fill="#F4F4F4" stroke="#666"/>
    <path d="M40 30 L40 86 L46 88 L46 34 Z" fill="#E2E2E2" stroke="#666"/>
    <path d="M190 34 L196 30 L196 92 L190 94 Z" fill="#E2E2E2" stroke="#666"/>
    <path d="M52 40 L130 24 L184 38 L184 54 L130 42 L52 58 Z" fill="none" stroke="#999"/>
    ${rep
      ? `<path d="M52 58 L120 44 L120 60 L52 74 Z" fill="${T}" stroke="${E}"/><path d="M120 44 L184 58 L184 74 L120 60 Z" fill="${V}" stroke="${EV}"/>`
      : `<path d="M52 58 L120 44 L184 58 L184 74 L120 60 L52 74 Z" fill="${T}" stroke="${E}"/>`}
    <path d="M52 74 L52 86 M184 74 L184 92 M120 60 L120 70" stroke="#999"/>
    <path d="M40 86 L120 70 L150 78 L150 104 L196 92" fill="none" stroke="#666"/>
  </svg>`;
}
function ilustracaoLatRodape(v) {
  // armário alto à direita com a lateral em verde-água; lupa no pé mostrando a lateral e o rodapé
  const T = '#A8E6E3', E = '#3E7E7A', chao = v === 'chao';
  const yLat = chao ? 116 : 104;
  const zoom = chao
    ? `<path d="M38 0 L58 0 L58 130 L38 130 Z" fill="${T}" stroke="${E}"/><path d="M58 78 L120 78 L120 96 L58 96 Z" fill="#F2F2F2" stroke="#555"/><path d="M58 96 L120 96" stroke="#555"/><path d="M0 114 L130 114" stroke="#888" stroke-dasharray="3 2"/>`
    : `<path d="M38 0 L58 0 L58 78 L38 78 Z" fill="${T}" stroke="${E}"/><path d="M38 78 L120 78 L120 96 L38 96 Z" fill="#F2F2F2" stroke="#555"/><path d="M44 96 L44 114 M120 96 L120 114" stroke="#777"/><path d="M44 96 L120 96 L120 114 L44 114 Z" fill="#E4E4E4" stroke="#555"/><path d="M0 114 L130 114" stroke="#888" stroke-dasharray="3 2"/>`;
  return `<svg viewBox="0 0 230 124" class="ilus" aria-hidden="true">
    <path d="M148 10 L162 2 L214 2 L200 10 Z" fill="#F4F4F4" stroke="#555"/>
    <path d="M148 10 L156 10 L156 ${yLat} L148 ${yLat} Z" fill="${T}" stroke="${E}"/>
    <path d="M148 10 L162 2 L162 ${yLat - 8} L148 ${yLat} Z" fill="${T}" stroke="${E}" opacity=".85"/>
    <path d="M200 10 L214 2 L214 ${yLat - 8} L200 ${yLat} Z" fill="#E6E6E6" stroke="#555"/>
    <path d="M156 10 L200 10 L200 ${chao ? 104 : 104} L156 104 Z" fill="#FFFFFF" stroke="#555"/>
    <path d="M178 10 L178 104 M156 40 L200 40 M156 72 L200 72" stroke="#888"/>
    ${chao ? '<path d="M156 106 L200 106 L200 116 L156 116 Z" fill="#E4E4E4" stroke="#555"/>' : '<path d="M152 104 L204 104 L204 116 L152 116 Z" fill="#E4E4E4" stroke="#555"/>'}
    <clipPath id="llr${v}"><circle cx="62" cy="58" r="44"/></clipPath>
    <circle cx="62" cy="58" r="44" fill="#FFFFFF" stroke="#333"/>
    <g clip-path="url(#llr${v})"><g transform="translate(4 -14)">${zoom}</g></g>
    <path d="M90 92 Q120 124 150 112" fill="none" stroke="#3B3BE0" stroke-width="1.2"/>
  </svg>`;
}
function ilustracaoLateral(v) {
  // chapa solta (simples ou dupla) com seta indo para a lateral da caixa, em verde-água
  const dupla = v === 'dupla', T = '#A8E6E3', E = '#3E7E7A';
  const solta = dupla
    ? '<path d="M44 14 L52 14 L52 112 L44 112 Z M53 14 L61 14 L61 112 L53 112 Z" fill="#E8E8E8" stroke="#444"/>'
    : '<path d="M50 14 L56 14 L56 112 L50 112 Z" fill="#E8E8E8" stroke="#444"/>';
  return `<svg viewBox="0 0 230 124" class="ilus" aria-hidden="true">
    ${solta}
    <path d="M76 60 L98 60 M92 55 L98 60 L92 65" fill="none" stroke="#666" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M112 20 L132 8 L196 8 L176 20 Z" fill="#F4F4F4" stroke="#555"/>
    <path d="M112 20 L${dupla ? 122 : 118} 20 L${dupla ? 122 : 118} 116 L112 116 Z" fill="${T}" stroke="${E}"/>
    <path d="M112 20 L132 8 L132 104 L112 116 Z" fill="${T}" stroke="${E}" opacity=".9"/>
    <path d="M176 20 L196 8 L196 104 L176 116 Z" fill="#EDEDED" stroke="#555"/>
    <path d="M132 8 L132 104 L196 104" fill="none" stroke="#777"/>
    <path d="M112 116 L176 116 L196 104" fill="none" stroke="#555"/>
    <path d="M${dupla ? 122 : 118} 104 L170 104 L170 26" fill="none" stroke="#999"/>
  </svg>`;
}
function ilustracaoRecuo(vert) {
  // módulo aberto visto de frente com a divisão em verde-limão; lupa mostra o recuo em relação à frente
  const V = '#C8F03C', E = '#6E8A12';
  const peca = vert
    ? `<path d="M52 18 L60 14 L60 78 L52 82 Z" fill="${V}" stroke="${E}"/><path d="M52 18 L52 82" stroke="${E}"/>`
    : `<path d="M14 46 L100 46 L106 42 L20 42 Z" fill="${V}" stroke="${E}"/><path d="M14 46 L100 46 L100 52 L14 52 Z" fill="${V}" stroke="${E}"/>`;
  const zoom = vert
    ? `<path d="M118 70 L118 120 M124 70 L124 120" stroke="#444"/><path d="M128 62 L136 62 L136 106 L128 106 Z" fill="${V}" stroke="${E}"/><path d="M110 112 L160 112" stroke="#444"/>`
    : `<path d="M112 80 L150 80 L150 90 L112 90 Z" fill="${V}" stroke="${E}"/><path d="M156 66 L156 118 M162 66 L162 118" stroke="#444"/>`;
  return `<svg viewBox="0 0 170 124" class="ilus" aria-hidden="true">
    <path d="M10 14 L104 14 L104 88 L10 88 Z" fill="#FFFFFF" stroke="#444"/>
    <path d="M10 14 L20 8 L114 8 L104 14" fill="#F2F2F2" stroke="#444"/>
    <path d="M104 14 L114 8 L114 82 L104 88" fill="#E9E9E9" stroke="#444"/>
    <path d="M16 20 L98 20 L98 82 L16 82 Z" fill="none" stroke="#999"/>
    ${peca}
    <clipPath id="lr${vert ? 'v' : 'h'}"><circle cx="138" cy="92" r="28"/></clipPath>
    <circle cx="138" cy="92" r="28" fill="#FFFFFF" stroke="#333"/>
    <g clip-path="url(#lr${vert ? 'v' : 'h'})">${zoom}</g>
    <path d="M70 92 Q90 112 112 104" fill="none" stroke="#666" stroke-width="1"/>
  </svg>`;
}
function ilustracaoTranspasse() {
  return `<svg viewBox="0 0 300 110" class="ilus" aria-hidden="true">
    <path d="M70 34 L132 24 L132 86 L76 102 Z" fill="#E6E6E6" stroke="#333" stroke-width="1.6"/>
    <path d="M120 22 L176 6 L176 70 L120 84 Z" fill="#F2F2F2" stroke="#333" stroke-width="1.6"/>
    <path d="M124 26 L152 52" stroke="#666" stroke-width="1"/><path d="M124 26 l2 6 M124 26 l6 2" stroke="#666"/>
    <clipPath id="ltr"><circle cx="186" cy="74" r="32"/></clipPath>
    <circle cx="186" cy="74" r="32" fill="#FFFFFF" stroke="#999"/>
    <g clip-path="url(#ltr)">
      <path d="M150 82 L206 70 L226 76 L170 90 Z" fill="#EDEDED" stroke="#555"/>
      <path d="M170 90 L170 110 L180 110 L180 88 Z" fill="#DDD" stroke="#555"/>
      <path d="M170 64 L196 58 L206 68 L180 74 Z" fill="none" stroke="#3B4FE0" stroke-dasharray="3 2"/>
    </g>
  </svg>`;
}
function ilustracaoFita(v) {
  // chapa em perspectiva; a fita de borda aparece em azul
  const todos = v === 'todos', A = '#3B6FF0';
  const lado = (d) => `<path d="${d}" fill="none" stroke="${A}" stroke-width="3.2" stroke-linejoin="round"/>`;
  return `<svg viewBox="0 0 230 124" class="ilus" aria-hidden="true">
    <text x="115" y="22" text-anchor="middle" font-family="Barlow, sans-serif" font-size="13" font-weight="700" fill="#222">${todos ? 'Todos os Lados' : 'Lados Visíveis'}</text>
    <path d="M60 72 L136 44 L176 70 L100 98 Z" fill="#FFFFFF" stroke="#888"/>
    <path d="M60 72 L60 77 L100 103 L100 98 Z" fill="#EFE6D8" stroke="#888"/>
    <path d="M100 98 L100 103 L176 75 L176 70 Z" fill="#EFE6D8" stroke="#888"/>
    <text x="118" y="74" text-anchor="middle" font-family="Barlow, sans-serif" font-size="8" fill="#999" transform="rotate(-2 118 74)">${todos ? 'PREMIUM' : 'PADRÃO'}</text>
    ${todos ? lado('M60 72 L136 44 L176 70 L100 98 Z') + lado('M60 77 L100 103 L176 75') : ''}
    ${lado('M100 100 L176 72')}
    ${todos ? '' : '<path d="M100 98 L176 70" fill="none" stroke="' + A + '" stroke-width="1.4"/>'}
  </svg>`;
}
function ilustracaoRegua(v) {
  // caixa aberta vista de frente pela esquerda; réguas em verde-água na traseira
  const T = '#9ED9D3', E = '#3E6E6A';
  let reg = '';
  if (v === 'horizontais' || v === 'topo') reg += `<path d="M100 14 L180 14 L180 28 L100 28 Z" fill="${T}" stroke="${E}"/>`;
  if (v === 'horizontais' || v === 'baixo') reg += `<path d="M100 74 L180 74 L180 88 L100 88 Z" fill="${T}" stroke="${E}"/>`;
  if (v === 'verticais') reg += `<path d="M100 14 L112 14 L112 92 L100 92 Z" fill="${T}" stroke="${E}"/><path d="M168 14 L180 14 L180 92 L168 92 Z" fill="${T}" stroke="${E}"/>`;
  return `<svg viewBox="0 0 230 124" class="ilus" aria-hidden="true">
    <path d="M100 12 L180 12 L180 92 L100 92 Z" fill="#F6F6F6" stroke="#777"/>
    ${reg}
    <path d="M70 110 L100 92 L180 92 L150 110 Z" fill="#E4E4E4" stroke="#777"/>
    <path d="M70 30 L100 12 L100 92 L70 110 Z" fill="#ECECEC" fill-opacity=".85" stroke="#777"/>
    <path d="M150 30 L180 12 L180 92 L150 110 Z" fill="#EFEFEF" fill-opacity=".55" stroke="#777"/>
    <path d="M70 30 L150 30 M70 110 L150 110 M70 30 L70 110 M150 30 L150 110 M100 12 L180 12" stroke="#777" fill="none"/>
  </svg>`;
}
function ilustracaoReguaDiv(v) {
  // vista de frente de um módulo com uma divisória; réguas em azul
  const A = '#A9C6F2', E = '#4A6FB5';
  const caixa = '<path d="M30 20 L200 20 L200 104 L30 104 Z" fill="#FFFFFF" stroke="#666"/><path d="M110 20 L120 20 L120 104 L110 104 Z" fill="#F2F2F2" stroke="#666"/>';
  let reg = '';
  if (v === 'inteiricaFundo') reg = `<path d="M36 28 L194 28 L194 40 L36 40 Z M36 84 L194 84 L194 96 L36 96 Z" fill="${A}" stroke="${E}" stroke-dasharray="3 2"/>`;
  if (v === 'porDivisoria') reg = `<path d="M36 28 L110 28 L110 40 L36 40 Z M120 28 L194 28 L194 40 L120 40 Z M36 84 L110 84 L110 96 L36 96 Z M120 84 L194 84 L194 96 L120 96 Z" fill="${A}" stroke="${E}"/>`;
  if (v === 'inteiricaUsinada') reg = `<path d="M36 28 L194 28 L194 40 L36 40 Z M36 84 L194 84 L194 96 L36 96 Z" fill="${A}" stroke="${E}"/><path d="M110 28 L120 28 M110 40 L120 40 M110 84 L120 84 M110 96 L120 96" stroke="#666"/>`;
  const zoom = v === 'inteiricaFundo' ? '' : `<circle cx="42" cy="96" r="20" fill="#FFFFFF" stroke="#4A6FB5"/><clipPath id="lz${v}"><circle cx="42" cy="96" r="20"/></clipPath><g clip-path="url(#lz${v})">${v === 'porDivisoria'
    ? `<path d="M36 76 L48 76 L48 120 L36 120 Z" fill="#F2F2F2" stroke="#666"/><path d="M20 90 L36 90 L36 102 L20 102 Z M48 90 L66 90 L66 102 L48 102 Z" fill="${A}" stroke="${E}"/>`
    : `<path d="M36 76 L48 76 L48 120 L36 120 Z" fill="#F2F2F2" stroke="#666"/><path d="M20 90 L66 90 L66 102 L20 102 Z" fill="${A}" stroke="${E}"/><path d="M36 90 L48 90 M36 102 L48 102" stroke="#666" stroke-dasharray="2 1"/>`}</g><path d="M60 88 Q90 70 112 90" fill="none" stroke="#4A6FB5" stroke-dasharray="2 2"/>`;
  return `<svg viewBox="0 0 230 124" class="ilus" aria-hidden="true">${caixa}${reg}${zoom}</svg>`;
}
function ilustracaoTopo(v) {
  // caixa no alto à direita com o topo em verde-água; lupa embaixo à esquerda mostrando o encontro do topo com a lateral
  const cima = v === 'cima';
  const topo = cima
    ? '<path d="M128 22 L146 10 L214 10 L196 22 Z" fill="#9ED9D3" stroke="#3E6E6A"/><path d="M128 22 L196 22 L196 28 L128 28 Z" fill="#9ED9D3" stroke="#3E6E6A"/><path d="M196 22 L214 10 L214 16 L196 28 Z" fill="#7FC7C0" stroke="#3E6E6A"/>'
    : '<path d="M128 22 L146 10 L214 10 L196 22 Z" fill="#F2F2F2" stroke="#555"/><path d="M134 22 L150 12 L208 12 L190 22 Z" fill="#9ED9D3" stroke="#3E6E6A"/>';
  const yL = cima ? 28 : 22;
  const zoom = cima
    ? '<path d="M40 30 L110 30 L110 48 L40 48 Z" fill="#9ED9D3" stroke="#3E6E6A"/><path d="M40 48 L58 48 L58 110 L40 110 Z" fill="#FFFFFF" stroke="#444"/>'
    : '<path d="M40 22 L58 22 L58 110 L40 110 Z" fill="#FFFFFF" stroke="#444"/><path d="M58 30 L110 30 L110 48 L58 48 Z" fill="#9ED9D3" stroke="#3E6E6A"/>';
  return `<svg viewBox="0 0 230 120" class="ilus" aria-hidden="true">
    <path d="M128 ${yL} L128 104 L134 104 L134 ${yL} Z" fill="#FFFFFF" stroke="#555"/>
    <path d="M196 ${yL} L214 ${yL - 12} L214 92 L196 104 Z" fill="#E9E9E9" stroke="#555"/>
    <path d="M190 ${yL} L196 ${yL} L196 104 L190 104 Z" fill="#FFFFFF" stroke="#555"/>
    <path d="M128 104 L196 104 L214 92 L146 92 Z" fill="#F2F2F2" stroke="#555"/>
    ${topo}
    <circle cx="196" cy="${cima ? 22 : 18}" r="7" fill="none" stroke="#3B3BE0"/>
    <clipPath id="lupat${v}"><circle cx="58" cy="70" r="46"/></clipPath>
    <circle cx="58" cy="70" r="46" fill="#FFFFFF" stroke="#333"/>
    <g clip-path="url(#lupat${v})">${zoom.replace(/(\d+)(?= L|" fill| Z)/g, m => m)}</g>
    <path d="M92 40 Q140 6 189 ${cima ? 20 : 16}" fill="none" stroke="#3B3BE0" stroke-width="1.2"/>
  </svg>`;
}
const FUROS_ITENS = [
  ['Gaveta', [['escareado', 'Fixação da frente (escareado)', 'furoEscareado'], ['corredica', 'Marcação da corrediça', 'marcCorredica'], ['cavilha', 'Cavilha lateral ↔ frente', 'cavilhaGaveta']]],
  ['Porta', [['dobradica', 'Marcação da dobradiça', 'marcDobradica'], ['caneco', 'Furo do caneco Ø35', 'furoCaneco']]],
];
function furosEstado() {
  const pad = {}; FUROS_ITENS.forEach(([, its]) => its.forEach(([k, , g]) => pad[k] = db.cfg[g] !== 'remover'));
  return cmTmp.furacoes === 'personalizar' && cmTmp.furosSel ? {...pad, ...cmTmp.furosSel} : pad;
}
function abrirFuros() {
  const est = furosEstado(), pers = cmTmp.furacoes === 'personalizar';
  const s = abrirSheet(`
    <h2 style="margin-top:4px">Furações</h2>
    <div class="muted" style="margin-top:-6px">Escolha quais furações e marcações saem nas peças.</div>
    <div class="seg-largo" role="group"><button data-fm="conta" aria-pressed="${!pers}">Seguir padrão da conta</button><button data-fm="personalizar" aria-pressed="${pers}">Personalizar</button></div>
    <p class="muted small">${pers ? 'Este modelo usa a seleção abaixo, sem seguir a conta.' : 'Seguindo Engenharia do produto > Furações. Alterar um item muda para Personalizar.'}</p>
    ${FUROS_ITENS.map(([grupo, its]) => `<h3 class="rot-lado">${grupo}</h3><div class="cards-op">${its.map(([k, r]) => `<button class="card-op card-chk" data-furo="${k}" aria-pressed="${est[k]}">${ilustracaoFuro(k)}<span class="chk-box" aria-hidden="true">${est[k] ? '<svg viewBox="0 0 24 24"><path d="M6 12.5l4 4 8-9" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' : ''}</span><span>${r}</span></button>`).join('')}</div>`).join('')}
    <div class="rodape-lado"><button class="btn blk" id="icOk">Concluir</button></div>`);
  s.classList.add('lado');
  s.querySelectorAll('[data-fm]').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.fm === 'personalizar') { cmTmp.furosSel = furosEstado(); cmTmp.furacoes = 'personalizar'; }
    else { cmTmp.furacoes = 'conta'; cmTmp.furosSel = null; }
    abrirFuros();
  }));
  s.querySelectorAll('[data-furo]').forEach(b => b.addEventListener('click', () => {
    const atual = furosEstado(); atual[b.dataset.furo] = !atual[b.dataset.furo];
    cmTmp.furosSel = atual; cmTmp.furacoes = 'personalizar'; abrirFuros();
  }));
  $('#icOk').addEventListener('click', () => voltarCM());
}
function ilustracaoFuro(k) {
  const G = '#3FA33F', P = '#3B4FE0', M = '#D9B98C';
  const seta = (x1, y1, x2, y2) => {
    const dx = x2 - x1, dy = y2 - y1, n = Math.hypot(dx, dy) || 1, ux = dx / n, uy = dy / n, h = 8, w = 5;
    const bx = x2 - ux * h, by = y2 - uy * h;
    return `<path d="M${x1} ${y1} L${bx} ${by}" stroke="${G}" stroke-width="2.4" stroke-linecap="round"/><path d="M${x2} ${y2} L${bx - uy * w} ${by + ux * w} L${bx + uy * w} ${by - ux * w} Z" fill="${G}"/>`;
  };
  const gaveta = '<path d="M60 70 L130 40 L190 66 L120 98 Z" fill="#FAFAFA" stroke="#555"/><path d="M60 70 L60 50 L130 20 L130 40 M130 20 L190 46 L190 66 M60 50 L120 78 L120 98 M120 78 L190 46" fill="none" stroke="#555"/>';
  const ics = {
    escareado:`<path d="M40 74 L90 50 L90 30 L40 54 Z" fill="#FAFAFA" stroke="#555"/><path d="M110 18 L180 34 L180 58 L110 42 Z" fill="#FAFAFA" stroke="#555"/><path d="M98 26 L132 50 M104 22 L140 46 M112 20 L150 44" stroke="${P}" stroke-dasharray="3 3"/>${seta(76, 82, 86, 58)}<circle cx="80" cy="52" r="1.6" fill="#333"/><circle cx="72" cy="64" r="1.6" fill="#333"/>`,
    corredica:`${gaveta}<circle cx="78" cy="58" r="1.8" fill="${P}"/><circle cx="100" cy="48" r="1.8" fill="${P}"/><circle cx="168" cy="72" r="1.8" fill="${P}"/><circle cx="174" cy="76" r="1.8" fill="${P}"/>${seta(52, 74, 74, 62)}`,
    cavilha:`<path d="M70 20 L130 8 L180 30 L120 44 Z" fill="#FAFAFA" stroke="#555"/><path d="M120 44 L120 78 L180 60 L180 30" fill="#F2F2F2" stroke="#555"/><path d="M110 50 L190 34 L190 70 L110 90 Z" fill="#FAFAFA" stroke="#555"/><path d="M116 52 L118 86" stroke="${M}" stroke-width="5"/>${seta(140, 40, 124, 58)}<circle cx="70" cy="84" r="18" fill="#FFF" stroke="#999"/><path d="M64 70 L76 70 L76 98 L64 98 Z" fill="${M}" stroke="#8a6a44"/><circle cx="70" cy="90" r="2.4" fill="#8a6a44"/>`,
    dobradica:`<rect x="50" y="6" width="130" height="104" fill="#EEEEEE"/><path d="M110 6 L112 110" stroke="#333" stroke-width="1.4"/><circle cx="72" cy="40" r="2" fill="${P}"/><circle cx="74" cy="92" r="2" fill="${P}"/><circle cx="132" cy="28" r="2" fill="${P}"/><circle cx="134" cy="92" r="2" fill="${P}"/><ellipse cx="128" cy="60" rx="18" ry="22" fill="${M}" stroke="#8a6a44"/>${seta(172, 40, 146, 34)}`,
    caneco:`<rect x="50" y="6" width="130" height="104" fill="#EEEEEE"/><path d="M98 6 L100 110" stroke="#333" stroke-width="1.4"/><circle cx="118" cy="20" r="2" fill="#333"/><circle cx="120" cy="96" r="2" fill="#333"/><ellipse cx="116" cy="58" rx="18" ry="22" fill="${M}" stroke="${P}" stroke-width="2"/>${seta(170, 58, 140, 58)}`,
  };
  return `<svg viewBox="0 0 230 116" class="ilus" aria-hidden="true">${ics[k]}</svg>`;
}
const OPS_FIX = [['minifix', 'Minifix e Cavilha'], ['parafuso', 'Somente Parafuso'], ['cavilha', 'Parafuso e Cavilha'], ['soCavilha', 'Somente Cavilha'], ['vb', 'VB'], ['vbDuplo', 'VB Duplo'], ['semFuro', 'Sem Furação']];
const NOME_FIX = Object.fromEntries(OPS_FIX.map(([k, r]) => [k, r.charAt(0) + r.slice(1).toLowerCase().replace('vb', 'VB')]));
const OPS_PARAF = [['4x40', 'Parafuso 4 x 40mm', '4 × 40'], ['3.5x40', 'Parafuso 3,5 x 40mm', '3,5 × 40']];
const OPS_PRAT = [['pitao', 'Suporte pino prateleira metal (pitão) PCT 100'], ['fixa', 'Prateleira fixa parafusada']];
function svgParafuso(rot) {
  return `<svg viewBox="0 0 160 70" class="ilus" aria-hidden="true">
    <path d="M30 22 Q24 32 30 42 L40 36 L40 28 Z" fill="#D8B54A" stroke="#8C7020"/>
    <path d="M40 28 L120 30 L132 32 L120 34 L40 36 Z" fill="#E3C35A" stroke="#8C7020"/>
    ${Array.from({length:12}, (_, i) => `<path d="M${46 + i * 6} 27.5 L${49 + i * 6} 36.5" stroke="#8C7020" stroke-width="1"/>`).join('')}
    <text x="80" y="58" text-anchor="middle" font-family="Barlow, sans-serif" font-size="13" fill="#222">${rot}</text>
  </svg>`;
}
function svgPitao() {
  return `<svg viewBox="0 0 90 70" aria-hidden="true"><path d="M14 34 L52 30 L52 42 L14 46 Z" fill="#C9CDD2" stroke="#666"/><ellipse cx="52" cy="36" rx="6" ry="12" fill="#DDE1E5" stroke="#666"/><path d="M52 32 L76 30 L76 40 L52 42" fill="#B7BCC2" stroke="#666"/><ellipse cx="76" cy="35" rx="3" ry="5" fill="#C9CDD2" stroke="#666"/></svg>`;
}
function abrirFixacao() {
  const v = cmTmp;
  const parafusoUsa = met => met === 'parafuso' || met === 'cavilha';
  const bloco = (titulo, info, chaveMet, ops, chavePar, thumb) => `
    <h3 class="rot-lado" style="margin-top:18px !important">${titulo}${info ? ` <span class="info-i" title="${info}">i</span>` : ''}</h3>
    <div class="linha-fix"><div class="thumb-fix">${thumb}</div><label class="f" style="margin:0;flex:1"><span>Método de fixação</span><select class="in" data-fix="${chaveMet}">${ops.map(([k, r]) => `<option value="${k}" ${String(v[chaveMet]) === k ? 'selected' : ''}>${r}</option>`).join('')}</select></label></div>
    ${chavePar && parafusoUsa(v[chaveMet]) ? `<h3 class="rot-lado">Tipo de parafuso</h3><div class="cards-op">${OPS_PARAF.map(([k, r, cur]) => `<button class="card-op" data-par="${chavePar}" data-v="${k}" aria-pressed="${v[chavePar] === k}">${svgParafuso(cur)}<span>${r}</span></button>`).join('')}</div>` : ''}`;
  const parafusoThumb = '<svg viewBox="0 0 90 70" aria-hidden="true"><path d="M10 30 Q6 36 10 42 L16 38 L16 34 Z" fill="#D8B54A" stroke="#8C7020"/><path d="M16 34 L74 35 L82 36 L74 37 L16 38 Z" fill="#E3C35A" stroke="#8C7020"/></svg>';
  const fm = TIPOS[cmTipo]?.fixMode;
  const s = abrirSheet(`${fm === 'prat' ? '' : `
    ${bloco('Fixação da CAIXARIA', '', 'metodoFix', OPS_FIX, 'parafusoCaixa', parafusoThumb)}
    <hr class="div-lado">
    ${bloco('Fixação dos Módulos INTERNOS', 'Módulos montados dentro de outro, como gaveteiros internos e caixas de gavetas internas.', 'metodoFixInt', OPS_FIX, 'parafusoInt', parafusoThumb)}`}
    ${['cama', 'mesa', 'painel'].includes(kindDe(cmTipo)) || fm === 'simples' ? '' : `${fm === 'prat' ? '' : '<hr class="div-lado">'}
    ${bloco('Fixação das PRATELEIRAS', 'Com pitão, a lateral recebe furos Ø5 no sistema 32 e o orçamento conta 4 pitões por prateleira.', 'suportePrat', OPS_PRAT, null, v.suportePrat === 'pitao' ? svgPitao() : parafusoThumb)}`}
    <div class="rodape-lado"><button class="btn blk" id="icOk">Concluir</button></div>`);
  s.classList.add('lado');
  s.querySelectorAll('[data-fix]').forEach(e => e.addEventListener('change', () => { cmTmp[e.dataset.fix] = e.value; const y = s.scrollTop; abrirFixacao(); $('#sheet').scrollTop = y; }));
  s.querySelectorAll('[data-par]').forEach(b => b.addEventListener('click', () => { cmTmp[b.dataset.par] = b.dataset.v; s.querySelectorAll(`[data-par="${b.dataset.par}"]`).forEach(x => x.setAttribute('aria-pressed', x === b)); }));
  $('#icOk').addEventListener('click', () => voltarCM());
}
function abrirEsp(k) {
  const c = CM_ESP.find(x => x.k === k);
  const cardChapa = (sb, v, r) => {
    const [tp, e] = typeof v === 'string' ? v.split(' ') : ['MDF', v];
    const larg = Math.max(4, Math.min(14, +e * 0.7));
    return `<button class="card-esp" data-cmv="${sb.k}" data-v="${v}" aria-pressed="${String(cmTmp[sb.k]) === String(v)}" aria-label="${r}">
      <svg viewBox="0 0 40 60" aria-hidden="true"><rect x="${20 - larg / 2}" y="6" width="${larg}" height="48" fill="#F4F4F4" stroke="#888"/></svg>
      <span class="num">${typeof v === 'string' ? `<small class="tp">${tp}</small>` : ''}${e}<small>mm</small></span></button>`;
  };
  const cardFita = (sb, v) => `<button class="card-esp fita" data-cmv="${sb.k}" data-v="${v}" aria-pressed="${String(cmTmp[sb.k]) === String(v)}">
      <span class="num-f">${String(v).replace('.', ',').replace(/^1$/, '1,0').replace(/^2$/, '2,0')} <small>mm</small></span>
      <svg viewBox="0 0 100 24" aria-hidden="true"><path d="M8 8 L78 16 L78 ${16 + +v * 2.8} L8 ${8 + +v * 2.8} Z" fill="#CDBFB6" stroke="#8A7A70"/><path d="M84 10 L84 ${18 + +v * 2.8} M81 10 L87 10 M81 ${18 + +v * 2.8} L87 ${18 + +v * 2.8}" stroke="#3B4FE0" stroke-width="1.6" stroke-dasharray="2 1.5"/></svg></button>`;
  const s = abrirSheet(`
    <h2 style="margin-top:4px">${c.r}</h2>
    ${c.d ? `<p class="muted small" style="margin-top:-6px">${c.d}</p>` : ''}
    ${c.notaTopo ? `<div class="nota-info" style="margin:6px 0 4px;border-color:var(--line);background:color-mix(in srgb,#3B4FE0 5%,var(--surface))"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#33414A"/><path d="M12 10.5v6M12 7.2v.1" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg><span>${c.notaTopo}</span></div>` : ''}
    ${c.sub.map(sb => `<div class="muted" style="margin:14px 0 10px">${sb.r}</div><div class="cards-esp">${sb.ops.map(([v, r]) => sb.k.startsWith('fita') ? cardFita(sb, v) : cardChapa(sb, v, r)).join('')}</div>`).join('')}
    <div class="rodape-lado"><button class="btn blk" id="icOk">Concluir</button></div>`);
  s.classList.add('lado');
  s.querySelectorAll('[data-cmv]').forEach(b => b.addEventListener('click', () => {
    cmTmp[b.dataset.cmv] = valorSeg(b.dataset.v);
    if (b.dataset.cmv === 'espBase' || b.dataset.cmv === 'espAcabBase') { cmTmp.espBase = cmTmp.espAcabBase = valorSeg(b.dataset.v); }
    s.querySelectorAll(`[data-cmv="${b.dataset.cmv}"]`).forEach(x => x.setAttribute('aria-pressed', x === b));
  }));
  $('#icOk').addEventListener('click', () => voltarCM());
}
function abrirItemCM(k) {
  if (CM_ESP.find(x => x.k === k)) return abrirEsp(k);
  if (k === 'furacoes') return abrirFuros();
  if (['fixacao', 'fixacaoCama', 'fixacaoMesa', 'fixacaoPrat'].includes(k)) return abrirFixacao();
  const c = [...CM_CAMPOS, ...CM_ESP].find(x => x.k === k), subs = c.sub || [{k:c.k, r:c.r, ops:c.ops}];
  const s = abrirSheet(`
    <h2 style="margin-top:4px">${c.tituloPainel || c.r}</h2>
    <div class="muted small" style="margin-top:-6px">Só para o modelo ${esc(padraoTipo(cmTipo).nome)}</div>
    ${c.d ? `<p class="muted">${c.d}</p>` : ''}
    ${c.layout === 'linhas' ? subs.map(sb => `<div class="linha-recuo"><div class="thumb-recuo">${ilustracaoCM(sb.k, '')}</div><label class="f" style="margin:0;flex:1"><span class="rot-lado" style="margin-top:4px !important">${sb.r}</span><input class="in" style="text-align:center" data-cmk="${sb.k}" inputmode="decimal" value="${cmTmp[sb.k]}"><span class="muted small" style="display:block;margin-top:6px">${sb.dica || ''}</span></label></div>`).join('') : subs.map(sb => sb.t === 'mm'
      ? `<hr class="div-lado"><label class="f"><span class="rot-lado">${sb.r}</span>${sb.sub2 ? `<span class="muted" style="display:block;margin:-6px 0 12px">${sb.sub2}</span>` : ''}${sb.ilus ? `<div class="ilus-campo">${ilustracaoCM(sb.k, '')}</div>` : ''}${sb.sufixo ? `<div class="in-sufixo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4v16M3 6l2-2 2 2M3 18l2 2 2-2" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="10" y="7" width="11" height="10" fill="none" stroke="currentColor" stroke-width="1.6"/></svg><input class="in" style="text-align:center" data-cmk="${sb.k}" inputmode="decimal" value="${cmTmp[sb.k]}"><span>mm</span></div>` : `<input class="in" style="text-align:center" data-cmk="${sb.k}" inputmode="decimal" value="${cmTmp[sb.k]}">`}${sb.dica ? `<span class="muted small" style="display:block;margin-top:6px">${sb.dica}</span>` : ''}</label>${sb.nota ? `<div class="nota-info"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#3B4FE0"/><path d="M12 10.5v6M12 7.2v.1" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg><span>${sb.nota}</span></div>` : ''}`
      : `${subs.length > 1 && !sb.semTitulo ? `<hr class="div-lado"><h3 class="rot-lado">${sb.r}</h3>` : ''}<div class="cards-op">${sb.ops.map(([v, r]) => { const il = ilustracaoCM(sb.ilusKey || sb.k, String(v)); const dz = sb.desab && sb.desab(cmTmp, v); return `<button class="card-op${il ? '' : ' so-texto'}" data-cmv="${sb.k}" data-v="${v}" aria-pressed="${String(cmTmp[sb.k]) === String(v)}"${dz ? ' disabled style="opacity:.45;cursor:not-allowed"' : ''}>${il}<span>${r}</span></button>`; }).join('')}</div>${sb.notaSe && sb.notaSe(cmTmp) ? `<div class="nota-info"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#3B4FE0"/><path d="M12 10.5v6M12 7.2v.1" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg><span>${sb.notaSe(cmTmp)}</span></div>` : ''}${sb.nota ? `<div class="nota-info"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#3B4FE0"/><path d="M12 10.5v6M12 7.2v.1" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg><span>${sb.nota}</span></div>` : ''}`).join('')}
    ${c.nota ? `<div class="nota-info"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#3B4FE0"/><path d="M12 10.5v6M12 7.2v.1" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg><span>${c.nota}</span></div>` : ''}
    <div class="rodape-lado"><button class="btn blk" id="icOk">Concluir</button></div>`);
  s.classList.add('lado');
  s.querySelectorAll('[data-cmv]').forEach(b => b.addEventListener('click', () => {
    cmTmp[b.dataset.cmv] = valorSeg(b.dataset.v);
    s.querySelectorAll(`[data-cmv="${b.dataset.cmv}"]`).forEach(x => x.setAttribute('aria-pressed', x === b));
  }));
  s.querySelectorAll('[data-cmk]').forEach(i => i.addEventListener('change', () => { const v = parseFloat(i.value.replace(',', '.')); cmTmp[i.dataset.cmk] = isNaN(v) ? 0 : Math.max(0, v); }));
  $('#icOk').addEventListener('click', () => { s.querySelectorAll('[data-cmk]').forEach(i => i.dispatchEvent(new Event('change'))); voltarCM(); });
}

/* ---------- preferências de construção ---------- */
const ICS = {
  alterados:'<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M8 15l14-7 14 7v16l-14 7-14-7z"/><path d="M8 15l14 7 14-7M22 22v16"/><path d="M27 33l7-7 3 3-7 7h-3z" fill="var(--accent)" stroke-width="1.3"/></svg>',
  estrutura:'<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><rect x="9" y="7" width="26" height="30"/><path d="M13 7v30M31 7v30M9 33h26M9 11h26"/></svg>',
  fundos:'<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M10 10l8-4v30l-8 4zM18 6h18v30H18"/><path d="M22 10h10v22H22z" opacity=".5"/></svg>',
  portas:'<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><rect x="8" y="8" width="28" height="28"/><path d="M22 8v28M19 20v5M25 20v5M13 12v6M13 30v-6M11 14l2-2 2 2M11 28l2 2 2-2"/></svg>',
  gavetas:'<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M6 20l10 8h22l-10-8z"/><path d="M6 20v7l10 8h22v-7"/><path d="M24 31h6"/></svg>',
  maquina:'<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M5 30h34v5H5z"/><circle cx="22" cy="22" r="8"/><path d="M22 14v-3M22 33v-3M14 22h-3M33 22h-3"/><path d="M8 30l4-14h20l4 14"/></svg>',
  estoque:'<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M6 30l16 7 16-7M6 24l16 7 16-7M6 18l16 7 16-7-16-7z"/></svg>',
  furacoes:'<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M6 16l10-6h22v18l-10 6H6z"/><path d="M6 16h22v18M28 16l10-6"/><circle cx="12" cy="25" r="2"/><circle cx="17" cy="25" r="2"/><circle cx="22" cy="25" r="2"/></svg>',
};
const ICO_CAMPO = (() => {
  const s = (d, extra = '') => `<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" ${extra}>${d}</svg>`;
  const porta = '<rect x="6" y="9" width="32" height="26"/><path d="M22 9v26M19 19v6M25 19v6"/>';
  const azul = 'stroke="#2F6FD6"';
  return {
    recuoRodape:s(`<path d="M10 6h20v30H10z"/><path d="M14 36h16v4H14z" fill="#9ED9D3" stroke="#3E6E6A"/>`),
    espBaseG:s(`<path d="M6 26l14-8 18 6-14 8z" fill="none" stroke="#6E8A12"/><path d="M6 26l14-8M10 28l14-8M14 30l14-8M24 32l14-8" stroke="#C8F03C" stroke-width="3"/>`),
    espAcabBaseG:s(`<path d="M6 26l14-8 18 6-14 8z" fill="none"/><path d="M6 26l18 6 14-8" stroke="#C8F03C" stroke-width="3.4"/>`),
    espAcabTrilhosG:s(`<path d="M12 6h22v34H12z"/><path d="M12 6h22v4H12zM12 36h22v4H12z" fill="#C8F03C" stroke="#6E8A12"/><path d="M22 10v26"/>`),
    espFrenteG:s(`<path d="M12 10l14-4 10 4v26l-10 4-14-4z" fill="none"/><path d="M8 12l12 4v24l-12-4z" fill="#C8F03C" stroke="#6E8A12"/>`),
    espCaixaG:s(`<path d="M10 8h24v30H10z" fill="none"/><path d="M10 8h4v30h-4zM30 8h4v30h-4zM10 8h24v4H10zM10 34h24v4H10z" fill="#C8F03C" stroke="#6E8A12"/>`),
    espDivG:s(`<path d="M10 8h24v30H10z"/><path d="M21 12h3v22h-3z" fill="#C8F03C" stroke="#6E8A12"/><path d="M24 22h10v3H24z" fill="#C8F03C" stroke="#6E8A12"/>`),
    espGavG:s(`<path d="M8 10h28v28H8z"/><path d="M10 13h24v7H10zM10 22h24v7H10zM10 31h24v5H10z" fill="#F2F2F2"/><path d="M34 12v24" stroke="#6E8A12"/>`),
    espPratG:s(`<path d="M10 8h24v30H10z"/><path d="M12 22l10-4 12 4-10 4z" fill="#C8F03C" stroke="#6E8A12"/>`),
    espFundoModG:s(`<path d="M10 8h24v30H10z"/><path d="M14 11h16v24H14z" fill="#C8F03C" stroke="#6E8A12"/>`),
    espFundoGavG:s(`<path d="M6 22l16-8 16 8-16 8z" fill="#C8F03C" stroke="#6E8A12"/><path d="M6 22v5l16 8 16-8v-5"/>`),
    espTampG:s(`<path d="M14 12l12-4 6 3v24l-12 4-6-3z" fill="#B9D4F0" stroke="#4A6FB5"/>`),
    rolo:s(`<circle cx="22" cy="22" r="15"/><circle cx="22" cy="22" r="7"/><path d="M22 7v3M22 34v3" opacity=".5"/>`),
    precificacaoCorte:s(`<path d="M8 22l20-12 10 6-20 12z"/><path d="M12 22l18-10" opacity=".4"/><circle cx="12" cy="33" r="6" stroke="#2F6FD6"/><path d="M12 29v8M10 31h3a1.5 1.5 0 0 1 0 3h-2a1.5 1.5 0 0 0 0 3h3" stroke="#2F6FD6" stroke-width="1.2"/>`),
    unidadeChapa:s(`<path d="M6 14l10-5 12 4-10 5z"/><path d="M6 14l22 22" opacity=".4"/><text x="26" y="38" font-size="11" fill="#2F6FD6" stroke="none" font-weight="600">M²</text>`),
    folgaRegua:s(`<path d="M6 18l12-6 12 6-12 6z"/><path d="M6 18v12l12 6V24M30 18v12l-12 6"/><path d="M30 14h8v12h-8z" fill="#3B3BE0" stroke="#3B3BE0"/><path d="M30 14l4 6 4-6" fill="#D0352B" stroke="#D0352B"/>`),
    distCaneco:s(`<path d="M8 6h28v32H8z"/><circle cx="20" cy="22" r="9"/><path d="M29 10h7" stroke="#2F6FD6" stroke-width="1.8"/><circle cx="20" cy="9" r="1.2" fill="currentColor"/><circle cx="20" cy="35" r="1.2" fill="currentColor"/>`),
    distMarcDob:s(`<path d="M8 6h28v32H8z"/><circle cx="22" cy="22" r="9" stroke-dasharray="2 2"/><path d="M22 9v13" stroke="#2F6FD6" stroke-dasharray="2 2"/><circle cx="22" cy="9" r="1.4" fill="currentColor"/><circle cx="22" cy="35" r="1.4" fill="currentColor"/>`),
    afastRegua:s(`<path d="M10 10h22v22H10z"/><path d="M10 32l6 4h22l-6-4M38 36V14l-6-4"/><path d="M14 36h20" stroke="#2F6FD6" stroke-width="2.4"/>`),
    folgaTamp:s(`<path d="M12 8h18v28H12z" fill="#9EC9E8" stroke="#2F6FD6"/><path d="M30 8l4 3v28l-4-3"/>`),
    largTravessa:s(`<path d="M8 12h4v22H8zM30 12h4v22h-4z" fill="#3B3BE0" stroke="#3B3BE0"/><path d="M12 12h18M12 16h18" stroke="#D0352B" stroke-width="2"/>`),
    profReguaCorrer:s(`<path d="M8 8h22v28H8z"/><path d="M8 32h22" /><path d="M12 36h20" stroke="#2F6FD6" stroke-width="2.4"/><path d="M30 8l6 4v28l-6-4"/>`),
    larguraReguas:s(`<path d="M10 10l14-4 12 4v22l-12 4-14-4z"/><path d="M10 28l14 4 12-4" stroke="#2F6FD6" stroke-width="2.4"/>`),
    recuoRodape:s(`<path d="M10 6h20v30H10z"/><path d="M14 36h16v4H14z" fill="#2F6FD6" stroke="#2F6FD6"/><path d="M10 38h4" stroke="#2F6FD6"/>`),
    diamMarcacao:s(`<path d="M6 16l10-6h22v18l-10 6H6z"/><path d="M6 16h22v18M28 16l10-6"/><circle cx="12" cy="25" r="1.6" fill="currentColor"/><circle cx="17" cy="25" r="1.6" fill="currentColor"/><circle cx="22" cy="25" r="1.6" fill="currentColor"/>`),
    furoEscareado:s(`<path d="M6 14h32v16H6z"/><path d="M14 18l3 4h2l3-4M30 18l-3 4h-2l-3-4" opacity=".0"/><path d="M12 19l2 3h2l2-3z M26 19l2 3h2l2-3z" fill="#2F6FD6" stroke="#2F6FD6"/>`),
    marcCorredica:s(`<path d="M6 10h8v26H6z"/><path d="M14 22h24v4H14z"/><circle cx="10" cy="24" r="1.6" fill="#2F6FD6" stroke="none"/><circle cx="10" cy="16" r="1.6" fill="#2F6FD6" stroke="none"/>`),
    marcDobradica:s(`<path d="M6 8h8v28H6z"/><path d="M14 18h10v8H14z"/><circle cx="10" cy="19" r="1.6" fill="#2F6FD6" stroke="none"/><circle cx="10" cy="25" r="1.6" fill="#2F6FD6" stroke="none"/><path d="M24 14h14v16H24z"/>`),
    furoCaneco:s(`<path d="M8 6h22v32H8z"/><circle cx="14" cy="14" r="4" stroke="#2F6FD6" stroke-width="2"/><circle cx="14" cy="30" r="4" stroke="#2F6FD6" stroke-width="2"/>`),
    cavilhaGaveta:s(`<path d="M6 30l10-8h22l-10 8z"/><path d="M6 30V18l10-8v12"/><path d="M18 16h10" stroke="#C9A271" stroke-width="4" stroke-linecap="round"/>`),
    fresaL:s(`<path d="M8 8v28h28"/><path d="M8 26h12V14h16" opacity=".4"/><path d="M18 24V14h10" stroke="#D0352B" stroke-width="2.4"/>`),
    prioridadeCorte:s(`<path d="M6 30l8-20h26l-8 20z"/><path d="M10 26l26-12M12 20l20 0" stroke="#D0352B" stroke-width="1.4" stroke-dasharray="2 2"/>`),
    margemEngrossada:s(`<path d="M6 26l18-12 14 8-18 12z"/><path d="M6 30l18-12 14 8-18 12" opacity=".5"/><text x="27" y="16" font-size="8" font-weight="700" fill="#2F6FD6" stroke="none">+10</text>`),
    refiloOperador:s(`<path d="M6 30l8-20h26l-8 20z"/><path d="M8 28l7-17" stroke="#2F6FD6" stroke-width="1.8" stroke-dasharray="2 2"/><circle cx="10" cy="34" r="3"/>`),
    canalFundo:s(`<path d="M10 8l6-3v32l-6 3z"/><path d="M16 5h4v32h-4"/><path d="M24 10l10 4v24l-10-4z" opacity=".6"/><path d="M14 22h6" stroke="#2F6FD6" stroke-width="2.2"/>`),
    folgaFundo:s(`<path d="M8 10h24v26H8z"/><path d="M12 14h16v18H12z" opacity=".5"/><path d="M28 30l6 6M34 30v6h-6" stroke="#2F6FD6" stroke-width="2"/>`),
    vaoRasgoMovel:s(`<path d="M6 30h32M6 30V12h14v8h6v-8h12v18"/><path d="M21 16v14" stroke="#C9A271" stroke-width="3"/><path d="M20 22h7" stroke="#2F6FD6" stroke-width="1.6"/>`),
    vaoRasgoGaveta:s(`<circle cx="22" cy="22" r="14"/><path d="M10 26h24M10 18h10v4h6v-4h8"/><path d="M22 18v8" stroke="#C9A271" stroke-width="3"/>`),
    alturaRasgoGaveta:s(`<path d="M6 30l10 6h22l-10-6z"/><path d="M6 30V16M16 36V22"/><path d="M10 28h8" stroke="#2F6FD6" stroke-width="2"/><path d="M30 26v10" stroke="#2F6FD6" stroke-width="1.6"/>`),
    recuoRasgo:s(`<path d="M8 8h16v28H8z"/><path d="M24 8l10 6v28l-10-6"/><path d="M18 8v28" stroke="#2F6FD6" stroke-width="2" stroke-dasharray="3 2"/><path d="M18 30h6" stroke="#2F6FD6" stroke-width="1.6"/>`),
    largAfastador:s(`<path d="M10 8h20v28H10z"/><path d="M14 12h12v20H14z" opacity=".5"/><rect x="11" y="24" width="4" height="10" ${azul} stroke-width="2"/>`),
    profGaveta:s(`<path d="M6 22l10 8h22l-10-8z"/><path d="M6 22v5l10 8h22v-5"/><path d="M14 12h22M14 9v6M36 9v6" ${azul} stroke-width="2"/>`),
    encaixeFundoGav:s(`<path d="M6 18l12-6 20 6-12 8z"/><path d="M6 18v9l20 9v-10M38 18v9l-12 9" /><path d="M10 22l16 8 8-4" ${azul} stroke-width="2"/>`),
    denteGaveta:s(`<path d="M8 14h28v18H8z"/><path d="M8 24h28" opacity=".5"/><path d="M12 32v-6h20v6" ${azul} stroke-width="2"/>`),
    descTopo:s(porta + `<path d="M12 18v-7M10 13l2-2 2 2" ${azul} stroke-width="2"/>`),
    descBase:s(porta + `<path d="M12 26v7M10 31l2 2 2-2" ${azul} stroke-width="2"/>`),
    descLaterais:s(porta + `<path d="M15 22H8M10 20l-2 2 2 2M29 22h7M34 20l2 2-2 2" ${azul} stroke-width="2"/>`),
    descEmbutida:s(`<rect x="6" y="9" width="32" height="26" ${azul} stroke-width="2"/><rect x="9" y="12" width="26" height="20"/><path d="M22 12v20"/>`),
    descVaos:s(porta + `<path d="M16 15l5 0M19 13l2 2-2 2M28 15h-5M25 13l-2 2 2 2" ${azul} stroke-width="2"/>`),
    dxfOrientacao:s(`<rect x="12" y="6" width="22" height="30"/><path d="M8 38h30M8 38V8M36 36l2 2-2 2M6 10l2-2 2 2" ${azul} stroke-width="1.8"/>`),
    dxfZero:s(`<rect x="10" y="6" width="24" height="32"/><text x="22" y="25" font-size="7" font-weight="700" text-anchor="middle" fill="currentColor" stroke="none">ZERO</text><circle cx="10" cy="38" r="2.5" fill="#2F6FD6" stroke="none"/>`),
    descontoFita:s(`<path d="M6 30l20-20h12L18 30z" fill="#C9A271" stroke="#8a6a44"/><path d="M26 10h12l-1 2H27z" fill="#7FD3C8" stroke="#3aa597"/><path d="M6 30h12v4H6z" fill="#b08b5e" stroke="#8a6a44"/>`),
    tipoMinifix:s(`<circle cx="12" cy="20" r="5"/><path d="M17 20h18M30 17v6M35 18v4" ${azul} stroke-width="2"/>`),
    otimizacao:s(`<circle cx="22" cy="22" r="13"/><circle cx="22" cy="22" r="3"/><path d="M22 6v4M22 34v4M6 22h4M34 22h4M11 11l3 3M30 30l3 3M11 33l3-3M30 14l3-3"/>`),
    refilo:s(`<path d="M6 30l8-20h26l-8 20z"/><path d="M9 28l7-16h20" ${azul} stroke-width="1.8" stroke-dasharray="2 2"/>`),
  };
})();
function valorCampo(c) {
  const cfg = db.cfg;
  if (c.t === 'multi') return c.resumo === 'refilo' ? `${fmtN(cfg.refiloSup)} mm superior, ${fmtN(cfg.refiloInf)} mm inferior, ${fmtN(cfg.refiloEsq)} mm esquerdo, ${fmtN(cfg.refiloDir)} mm direito` : 'Ver detalhes';
  return rotuloValor(c, cfg[c.k]);
}
function padraoCampo(c) {
  if (c.t === 'multi') return c.sub.map(([k, r]) => `${r.toLowerCase()} ${fmtN(CFG_PADRAO[k], 1)} mm`).join(', ');
  return rotuloValor(c, CFG_PADRAO[c.k]);
}
const campoAlterado = c => (c.keys || [c.k]).some(k => String(db.cfg[k]) !== String(CFG_PADRAO[k]));
function rotuloValor(campo, v) {
  if (campo.t === 'seg') { const o = campo.ops.find(x => String(x[0]) === String(v)); return o ? o[1] : String(v); }
  if (campo.t === 'mm') return +v === 0 && campo.k === 'profGaveta' ? 'Automática' : +v === 0 && campo.k === 'rolo' ? 'Sem arredondar' : `${fmtN(+v, String(v).includes('.') ? 1 : 0)} ${campo.un || 'mm'}`;
  return String(v);
}
function itensAlterados() {
  const lista = [];
  SECOES.forEach(s => s.campos.forEach(c => { if (campoAlterado(c)) lista.push({secao:s, campo:c}); }));
  return lista;
}
function controleCampo(c) {
  const cfg = db.cfg;
  if (c.t === 'mm') return `<label class="f"><span>${c.r}</span><div class="in-mm${c.un ? ' un-' + c.un : ''}"><input class="in" data-k="${c.k}" inputmode="decimal" value="${cfg[c.k]}"></div></label>`;
  if (c.t === 'seg') return `<div class="linha"><span>${c.r}</span>${seg(c.k, c.ops, cfg, 'data-b')}</div>`;
  if (c.t === 'multi') return `<h3>${c.r}</h3><div class="g2">${c.sub.map(([k, r]) => `<label class="f"><span>${r}</span><div class="in-mm"><input class="in" data-k="${k}" inputmode="decimal" value="${cfg[k]}"></div></label>`).join('')}</div>`;
  return `<h3>${c.r}</h3>${swatches(c.k, cfg, 'data-cfgcor')}`;
}
function abrirCampo(secId, k, voltar) {
  const sec = SECOES.find(s => s.id === secId), c = sec.campos.find(x => x.k === k);
  const s = abrirSheet(`
    <button class="btn sec peq" id="cpVoltar" style="margin-top:6px"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>${voltar === 'alterados' ? 'Itens alterados' : sec.titulo}</button>
    <div class="campo-topo">${ICO_CAMPO[k] || ICS[secId] || ''}<div><h2 style="margin:0">${c.r}</h2><div class="muted small">${sec.titulo}. Padrão: ${padraoCampo(c)}</div></div></div>
    ${c.d ? `<p class="muted">${c.d}</p>` : ''}
    ${controleCampo(c)}
    <div class="acoes">
      ${campoAlterado(c) ? '<button class="btn sec" id="cpPadrao">Voltar ao padrão</button>' : ''}
      <button class="btn" id="cpOk">Pronto</button>
    </div>`);
  ligarCampos(s, () => abrirCampo(secId, k, voltar));
  const volta = () => voltar === 'alterados' ? abrirSecao('alterados') : abrirSecao(secId);
  $('#cpVoltar').addEventListener('click', volta);
  $('#cpOk').addEventListener('click', volta);
  $('#cpPadrao')?.addEventListener('click', () => { (c.keys || [c.k]).forEach(x => db.cfg[x] = CFG_PADRAO[x]); mudouCfg(); abrirCampo(secId, k, voltar); });
}
function itemCampo(secId, c, origem) {
  return `<button class="alt-item" data-campo="${secId}|${c.k}" data-origem="${origem}">
    <span class="alt-ic">${ICO_CAMPO[c.k] || ICS[secId] || ''}</span>
    <span class="alt-tx"><b>${c.r}</b><span>${esc(valorCampo(c))}</span></span>
    <svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg></button>`;
}
function ligarItens(s) {
  s.querySelectorAll('[data-campo]').forEach(b => b.addEventListener('click', () => { const [sid, k] = b.dataset.campo.split('|'); abrirCampo(sid, k, b.dataset.origem); }));
}
function abrirSecao(id) {
  if (id === 'alterados') {
    const alt = itensAlterados(), mods = Object.keys(db.modelos);
    const s = abrirSheet(`<div class="sheet-larga-mark"></div><h2>Itens alterados</h2>
      ${!alt.length && !mods.length ? '<div class="vazio">Tudo está no padrão original.</div>' : ''}
      <div class="alt-grid">${alt.map(({secao, campo}) => itemCampo(secao.id, campo, 'alterados')).join('')}</div>
      ${mods.length ? `<h3>Modelos personalizados</h3><div class="alt-grid">${mods.map(k => `<div class="alt-item">${`<span class="alt-ic">${iconeTipo(k)}</span>`}<span class="alt-tx"><b>${esc(TIPOS[k].nome)}</b><span>${resumoCampos(k, padraoTipo(k))}</span></span><button class="btn sec peq" data-voltamod="${k}">Restaurar</button></div>`).join('')}</div>` : ''}`);
    $('#sheet').classList.add('larga');
    ligarItens(s);
    s.querySelectorAll('[data-voltamod]').forEach(b => b.addEventListener('click', () => { delete db.modelos[b.dataset.voltamod]; mudouCfg(); abrirSecao('alterados'); }));
    return;
  }
  const sec = SECOES.find(x => x.id === id);
  const s = abrirSheet(`<h2>${sec.titulo}</h2><div class="alt-grid">${sec.campos.map(c => itemCampo(id, c, id)).join('')}</div>
    <div class="acoes"><button class="btn blk" id="secOk">Pronto</button></div>`);
  $('#sheet').classList.add('larga');
  ligarItens(s);
  $('#secOk').addEventListener('click', fecharSheet);
}

function renderPrefs() {
  const el = $('#v-prefs');
  const alt = itensAlterados(), nModelosAlt = Object.keys(db.modelos).length;
  const linhaEng = (id, titulo, n, ic) => `<button class="eng" data-secao="${id}">${ic}<div><b>${titulo}</b><span>${plural(n, 'item', 'itens')}</span></div><svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg></button>`;
  const grupoCat = grupo => CATS.filter(c => c.grupo === grupo).map(cat => {
    const tipos = Object.keys(TIPOS).filter(k => TIPOS[k].cat === cat.id);
    return `<details class="acc">
      <summary><b>${cat.nome}</b> <span class="muted">(${tipos.length})</span><span style="flex:1"></span><button class="btn sec peq" data-todos="${cat.id}">${IC.lapis} Editar todos</button><svg class="seta" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg></summary>
      <div class="mcards">${tipos.map(k => { const t = padraoTipo(k), alterado = !!db.modelos[k] || !!(db.construcao || {})[k]; return `<div class="mcard">
        ${alterado ? '<span class="selo">Editado</span>' : ''}
        <button class="mc-img" data-modelo="${k}" aria-label="Editar ${esc(t.nome)}">${iconeTipo(k)}</button>
        <div class="mc-pe"><div class="txt"><b>${esc(t.nome)}</b><span>${resumoCampos(k, t)}${t.esp ? `, ${t.esp} mm` : ''}</span></div>
        <button class="mais" data-menumod="${k}" aria-label="Opções de ${esc(t.nome)}">${IC.pontos}</button></div></div>`; }).join('')}</div>
    </details>`;
  }).join('');
  el.innerHTML = `<div class="pagina-larga">
    <h1>Preferências de construção</h1>
    <p class="muted">Determine os padrões de construção e as espessuras dos seus projetos.</p>
    <div class="ancoras">
      <button data-ir="pf-eng">Engenharia do produto</button><button data-ir="pf-moveis">Modelos de móveis</button><button data-ir="pf-avulsas">Modelos de partes avulsas</button><button data-ir="pf-extra">Modelos adicionais</button><button data-ir="pf-reset">Reconfigurar padrão</button>
    </div>
    <h2 id="pf-eng">Engenharia do produto</h2>
    <div class="lista-eng">
      ${linhaEng('alterados', 'Itens alterados', alt.length + nModelosAlt, ICS.alterados)}
      ${SECOES.map(s => linhaEng(s.id, s.titulo, s.campos.length, ICS[s.id])).join('')}
    </div>
    <h2 style="margin-top:28px">Modelos padrão</h2>
    <p class="muted small" style="margin-top:-4px">Medidas e configurações com que cada modelo entra no projeto.</p>
    <h3 id="pf-moveis">Modelos de móveis</h3>
    ${grupoCat('moveis')}
    <h3 id="pf-avulsas" style="margin-top:20px">Modelos de partes avulsas</h3>
    ${grupoCat('avulsas')}
    <div class="barra-proj" id="pf-extra" style="margin-top:28px">
      <h2>Modelos adicionais</h2>
      <button class="btn" id="addModelo">${IC.mais} Adicionar modelo</button>
    </div>
    ${db.modelosExtra.length ? `<div class="acc-lista">${db.modelosExtra.map(x => `<div class="mrow">${iconeTipo(x.base)}<div class="txt"><b>${esc(x.campos.nome || x.nome)}</b><span>A partir de ${esc(TIPOS[x.base].nome)}, ${resumoCampos(x.base, x.campos)}</span></div>
      <button class="icon-btn" data-delextra="${x.id}" aria-label="Excluir modelo">${IC.del}</button><button class="btn sec peq" data-editextra="${x.id}">${IC.lapis} Editar</button></div>`).join('')}</div>`
      : `<div class="vazio">Nenhum modelo adicional ainda. Use “Adicionar modelo” ou, no projeto, “Salvar como modelo adicional” dentro de um módulo.</div>`}
    <div class="card reset" id="pf-reset">
      <h3 style="margin-top:0">Reconfigurar padrão construtivo</h3>
      <p class="muted" style="margin:0">Volta todas as opções de engenharia e os modelos padrão para a configuração original. Os modelos adicionais, preços e projetos são mantidos.</p>
      <div class="aviso">Ao continuar, as preferências de construção atuais serão perdidas.</div>
      <div class="acoes"><button class="btn perigo" id="btnReset">${confirmaReset ? 'Toque de novo para confirmar' : 'Reconfigurar padrão'}</button></div>
    </div>
  </div>`;
  el.querySelectorAll('[data-ir]').forEach(b => b.addEventListener('click', () => document.getElementById(b.dataset.ir).scrollIntoView({behavior:'smooth', block:'start'})));
  el.querySelectorAll('[data-secao]').forEach(b => b.addEventListener('click', () => abrirSecao(b.dataset.secao)));
  el.querySelectorAll('[data-todos]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); editarTodos(b.dataset.todos); }));
  el.querySelectorAll('[data-modelo]').forEach(b => b.addEventListener('click', () => abrirModelo(b.dataset.modelo)));
  el.querySelectorAll('[data-menumod]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.menumod, alterado = !!db.modelos[k] || !!(db.construcao || {})[k];
    const sh = abrirSheet(`<h2>${esc(padraoTipo(k).nome)}</h2>
      <button class="opcao" data-op="ed">${IC.lapis}Editar modelo</button>
      ${alterado ? `<button class="opcao" data-op="rest">${IC.dup}Restaurar padrão original</button>` : ''}`);
    sh.querySelector('[data-op="ed"]').addEventListener('click', () => abrirModelo(k));
    sh.querySelector('[data-op="rest"]')?.addEventListener('click', () => { const o = db.modelos[k], oc = (db.construcao || {})[k]; delete db.modelos[k]; if (db.construcao) delete db.construcao[k]; fecharSheet(); mudouCfg(); toast('Modelo restaurado', () => { if (o) db.modelos[k] = o; if (oc) db.construcao[k] = oc; mudouCfg(); }); });
  }));
  el.querySelectorAll('[data-restaura]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.restaura, o = db.modelos[k]; delete db.modelos[k]; mudouCfg(); toast('Modelo restaurado', () => { db.modelos[k] = o; mudouCfg(); }); }));
  $('#addModelo').addEventListener('click', () => abrirTipos(tipo => { editTmp = mod(tipo); editId = null; editModo = 'extra'; renderEditor(); }));
  el.querySelectorAll('[data-editextra]').forEach(b => b.addEventListener('click', () => {
    const x = db.modelosExtra.find(e => e.id === b.dataset.editextra);
    editTmp = mod(x.base, {...x.campos}); editId = x.id; editModo = 'extra'; renderEditor();
  }));
  el.querySelectorAll('[data-delextra]').forEach(b => b.addEventListener('click', () => {
    const i = db.modelosExtra.findIndex(e => e.id === b.dataset.delextra), [rem] = db.modelosExtra.splice(i, 1); mudouCfg();
    toast(`“${rem.nome}” excluído`, () => { db.modelosExtra.splice(i, 0, rem); mudouCfg(); });
  }));
  $('#btnReset').addEventListener('click', () => {
    if (!confirmaReset) { confirmaReset = true; renderPrefs(); return; }
    confirmaReset = false;
    const antes = {cfg:JSON.parse(JSON.stringify(db.cfg)), modelos:JSON.parse(JSON.stringify(db.modelos))};
    CONSTR_KEYS.forEach(k => db.cfg[k] = CFG_PADRAO[k]); db.modelos = {}; mudouCfg();
    toast('Padrão construtivo reconfigurado', () => { db.cfg = antes.cfg; db.modelos = antes.modelos; mudouCfg(); });
  });
}
let confirmaReset = false;
function editarTodos(catId) {
  const cat = CATS.find(c => c.id === catId), tipos = Object.keys(TIPOS).filter(k => TIPOS[k].cat === catId);
  const caixa = tipos.every(k => kindDe(k) === 'caixa'), parede = tipos.some(k => TIPOS[k].pos === 'parede');
  const s = abrirSheet(`<h2>Editar todos: ${cat.nome}</h2>
    <p class="muted small">Deixe em branco o que não quiser mudar. Vale para ${plural(tipos.length, 'modelo')}.</p>
    ${caixa ? `<div class="g2"><label class="f"><span>Altura</span><div class="in-mm"><input class="in" id="etA" inputmode="numeric" placeholder="manter"></div></label>
      <label class="f"><span>Profundidade</span><div class="in-mm"><input class="in" id="etP" inputmode="numeric" placeholder="manter"></div></label></div>
      ${parede ? `<label class="f"><span>Altura do chão até a base</span><div class="in-mm"><input class="in" id="etE" inputmode="numeric" placeholder="manter"></div></label>` : ''}` : ''}
    <div class="linha"><span>Espessura</span><div class="seg" id="etEsp"><button data-v="" aria-pressed="true">Manter</button><button data-v="15" aria-pressed="false">15 mm</button><button data-v="18" aria-pressed="false">18 mm</button></div></div>
    <div class="acoes"><button class="btn" id="etOk">Aplicar a todos</button><button class="btn sec" id="etCanc">Cancelar</button></div>`);
  let esp = '';
  s.querySelectorAll('#etEsp button').forEach(b => b.addEventListener('click', () => { esp = b.dataset.v; s.querySelectorAll('#etEsp button').forEach(x => x.setAttribute('aria-pressed', x === b)); }));
  $('#etCanc').addEventListener('click', fecharSheet);
  $('#etOk').addEventListener('click', () => {
    const num = id => { const e = $(id); const v = e ? parseInt(e.value, 10) : NaN; return isNaN(v) ? null : v; };
    const A = num('#etA'), P = num('#etP'), E = num('#etE');
    tipos.forEach(k => {
      const o = {...(db.modelos[k] || {})};
      if (A) o.A = clamp(A, 150, 2700);
      if (P) o.P = clamp(P, 150, 1200);
      if (E !== null && TIPOS[k].pos === 'parede') o.elev = clamp(E, 0, 2600);
      if (esp) o.esp = +esp;
      if (Object.keys(o).length) db.modelos[k] = o;
    });
    fecharSheet(); mudouCfg(); toast(`${cat.nome} atualizados`);
  });
}

function renderPrecos() {
  const cfg = db.cfg, el = $('#v-precos');
  el.innerHTML = `<div class="pagina">
    <h1>Precificação</h1>
    <p class="muted">Use os preços do seu fornecedor. O orçamento de cada projeto é recalculado na hora.</p>
    <h2>Chapas</h2>
    <div class="card">
      <div class="g2">${campoCfg('MDF 3 mm', 'precos.MDF 3mm', 'R$ por chapa')}${campoCfg('MDF 6 mm', 'precos.MDF 6mm', 'R$ por chapa')}${campoCfg('MDF 9 mm', 'precos.MDF 9mm', 'R$ por chapa')}${campoCfg('MDF 15 mm', 'precos.MDF 15mm', 'R$ por chapa')}${campoCfg('MDF 18 mm', 'precos.MDF 18mm', 'R$ por chapa')}${campoCfg('MDF 25 mm', 'precos.MDF 25mm', 'R$ por chapa')}${campoCfg('HDF 3 mm', 'precos.HDF 3mm', 'R$ por chapa')}${campoCfg('HDF 6 mm', 'precos.HDF 6mm', 'R$ por chapa')}</div>
      ${campoCfg('Acréscimo para padrão madeirado', 'acrMadeirado', '%')}
      <div class="linha"><span>Unidade padrão das chapas</span>${seg('unidadeChapa', [['inteiras', 'Chapas inteiras'], ['m2', 'Metro quadrado']], cfg, 'data-b')}</div>
    </div>
    <h2>Fita e ferragens</h2>
    <div class="card">
      <div class="g2">${campoCfg('Fita de borda', 'precoFita', 'R$ por metro')}${campoCfg('Dobradiça', 'precoDobradica', 'R$ por unidade')}${campoCfg('Dobradiça 90° (canto reto)', 'precoDob90', 'R$ por unidade')}${campoCfg('Corrediça', 'precoCorredica', 'R$ por par')}${campoCfg('Puxador', 'precoPuxador', 'R$ por unidade')}${campoCfg('Suporte de prateleira (pitão)', 'precoPitao', 'R$ por unidade')}${campoCfg('Kit de porta de correr', 'precoKitCorrer', 'R$ por armário')}${campoCfg('Pistão para báscula', 'precoPistao', 'R$ por unidade')}${campoCfg('Cabideiro (tubo e suportes)', 'precoCabideiro', 'R$ por unidade')}${campoCfg('Taxa do marketplace', 'taxaMarketplace', '% da venda')}</div>
      ${campoCfg('Parafusos, cavilhas e cola', 'kitModulo', 'R$ por módulo')}
    </div>
    <h2>Serviço de corte</h2>
    <div class="card">
      <div class="linha"><span>Cobrar corte por</span>${seg('precificacaoCorte', [['pecas', 'Peças cortadas'], ['metros', 'Metros de corte'], ['chapas', 'Chapas cortadas'], ['nenhum', 'Não cobrar']], cfg, 'data-b')}</div>
      <div class="g2">${campoCfg('Por peça cortada', 'precoCortePeca', 'R$')}${campoCfg('Por metro de corte', 'precoCorteMetro', 'R$')}${campoCfg('Por chapa cortada', 'precoCorteChapa', 'R$')}</div>
    </div>
    <h2>Mão de obra e lucro</h2>
    <div class="card">
      <div class="g2">${campoCfg('Mão de obra', 'maoObra', '% sobre materiais')}${campoCfg('Margem de lucro', 'margem', '%')}${campoCfg('Impostos', 'impostos', '% sobre a venda')}${campoCfg('Instalação e frete padrão', 'instalacao', 'R$')}</div>
    </div>
    <h2>Proposta</h2>
    <div class="card">
      ${campoCfg('Seu nome', 'nomeUsuario', 'aparece na saudação', 'text')}
      ${campoCfg('Nome da empresa', 'empresa', 'aparece no PDF e nas etiquetas', 'text')}
      ${campoCfg('Contato no PDF', 'contato', 'telefone, Instagram', 'text')}
      ${campoCfg('Prazo de entrega', 'prazo', '', 'text')}
      ${campoCfg('Forma de pagamento', 'pagamento', '', 'text')}
      ${campoCfg('Validade', 'validade', 'dias', 'numeric')}
    </div>
  </div>`;
  ligarCampos(el);
}

/* ---------- estoque ---------- */
function renderEstoque() {
  const el = $('#v-estoque');
  const itens = Object.entries(db.estoque).sort((a, b) => a[0].localeCompare(b[0], 'pt-BR'));
  el.innerHTML = `<div class="pagina">
    <h1>Meu estoque</h1>
    <p class="muted">Chapas inteiras que você já tem na marcenaria. Na aba Corte de cada projeto, o app mostra quanto falta comprar.</p>
    <div class="tab-wrap" style="margin-top:12px"><table>
      <thead><tr><th>Material</th><th class="n">Chapas</th><th></th></tr></thead>
      <tbody>${itens.map(([k, q]) => `<tr><td>${esc(k)}</td><td class="n"><div class="step"><button data-est="${esc(k)}" data-d="-1" aria-label="Menos">−</button><b>${q}</b><button data-est="${esc(k)}" data-d="1" aria-label="Mais">+</button></div></td><td class="n"><button class="icon-btn" data-estdel="${esc(k)}" aria-label="Remover ${esc(k)}">${IC.del}</button></td></tr>`).join('') || '<tr><td colspan="3" class="muted">Nenhuma chapa cadastrada ainda.</td></tr>'}</tbody>
    </table></div>
    <h2>Adicionar chapas</h2>
    <div class="card">
      <div class="g2">
        <label class="f"><span>Material</span><select class="in" id="estBase">${MATERIAIS_BASE.map(b => `<option>${b}</option>`).join('')}</select></label>
        <label class="f" id="estCorWrap"><span>Cor</span><select class="in" id="estCor">${Object.keys(CORES).map(c => `<option>${esc(c)}</option>`).join('')}</select></label>
      </div>
      <label class="f"><span>Quantidade de chapas</span><input class="in" id="estQtd" inputmode="numeric" value="1"></label>
      <div class="acoes"><button class="btn" id="estAdd">${IC.mais} Adicionar ao estoque</button></div>
    </div>
  </div>`;
  const base = $('#estBase');
  const atual = () => { $('#estCorWrap').hidden = base.value.startsWith('HDF'); };
  base.addEventListener('change', atual); atual();
  $('#estAdd').addEventListener('click', () => {
    const q = parseInt($('#estQtd').value, 10);
    if (!(q > 0)) { toast('Informe uma quantidade maior que zero'); return; }
    const k = base.value.startsWith('HDF') ? base.value : `${base.value} ${$('#estCor').value}`;
    db.estoque[k] = (db.estoque[k] || 0) + q; cache = null; salvar(); renderEstoque(); toast(`${plural(q, 'chapa')} de ${k} adicionada(s)`);
  });
  el.querySelectorAll('[data-est]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.est; db.estoque[k] = Math.max(0, (db.estoque[k] || 0) + +b.dataset.d); salvar(); renderEstoque();
  }));
  el.querySelectorAll('[data-estdel]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.estdel, q = db.estoque[k]; delete db.estoque[k]; salvar(); renderEstoque();
    toast(`${k} removido`, () => { db.estoque[k] = q; salvar(); renderEstoque(); });
  }));
}

/* ---------- etiquetas ---------- */
function qrMatriz(texto) {
  if (typeof qrcode !== 'function') return null;
  try { const q = qrcode(0, 'M'); q.addData(ascii(texto)); q.make(); return q; } catch (e) { return null; }
}
function qrSVG(texto, tam) {
  const q = qrMatriz(texto); if (!q) return '';
  const n = q.getModuleCount(); let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
  return `<svg width="${tam}" height="${tam}" viewBox="-1 -1 ${n + 2} ${n + 2}" aria-label="QR code de exemplo" role="img"><rect x="-1" y="-1" width="${n + 2}" height="${n + 2}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}
const URL_APP = 'https://claude.ai/artifact/G4FcDeQCDGBbBJVm9XGDQv';
/* QR da etiqueta: leva o módulo inteiro (só o que difere do padrão), então a página da peça abre em qualquer celular, sem conta */
const B62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
function b62Enc(str) { let n = 1n; new TextEncoder().encode(str).forEach(b => { n = n * 256n + BigInt(b); }); let r = ''; while (n > 1n) { r = B62[Number(n % 62n)] + r; n /= 62n; } return r; }
function b62Dec(s) { let n = 0n; for (const ch of s) { const i = B62.indexOf(ch); if (i < 0) throw new Error('b62'); n = n * 62n + BigInt(i); } const by = []; while (n > 255n) { by.unshift(Number(n % 256n)); n /= 256n; } if (n !== 1n) throw new Error('b62'); return new TextDecoder().decode(new Uint8Array(by)); }
function comDbNeutro(cfgDif, constrDif, fn) { // roda fn com a configuração de conta nova + as diferenças dadas (não depende da conta de quem abre)
  const velho = db, base = dbBaseNovo(), constr = {...base.construcao};
  Object.keys(constrDif || {}).forEach(t => { constr[t] = {...(base.construcao[t] || {}), ...constrDif[t]}; });
  db = {...velho, cfg:{...base.cfg, ...cfgDif}, construcao:constr, modelos:{}};
  try { return fn(); } finally { db = velho; }
}
const QR_MOD_IGNORA = new Set(['id', 'cx', 'cz', 'cy', 'rot', 'ry', 'y', 'oculto3d', 'qtd']);
const QR_CFG_IGNORA = new Set(['empresa', 'contato', 'nomeUsuario', 'etq', 'logo', 'chapaC', 'chapaL', 'otimizacao', 'kerf', 'refiloSup', 'refiloInf', 'refiloEsq', 'refiloDir', 'girar', 'prioridadeCorte', 'refiloOperador', 'dxfOrientacao', 'dxfZero']);
function dadosModuloQR(m, p) {
  const j = JSON.stringify, base = dbBaseNovo(), neutro = comDbNeutro({}, {}, () => mod(m.tipo, {}));
  const dm = {}, dc = {}, dk = {};
  Object.keys(m).forEach(k => { if (QR_MOD_IGNORA.has(k) || m[k] === undefined) return; if (j(m[k]) !== j(neutro[k])) dm[k] = k === 'nome' ? String(m[k]).slice(0, 32) : m[k]; });
  Object.keys(db.cfg).forEach(k => { if (QR_CFG_IGNORA.has(k)) return; const a = j(db.cfg[k]); if (a !== undefined && a !== j(base.cfg[k]) && a.length < 100) dc[k] = db.cfg[k]; });
  const cc = (db.construcao || {})[m.tipo] || {}, cb = base.construcao[m.tipo] || {}; Object.keys(cc).forEach(k => { if (j(cc[k]) !== j(cb[k])) dk[k] = cc[k]; });
  const d = {t:m.tipo}; if (p && p.id) d.i = [p.id, m.id]; if (Object.keys(dm).length) d.m = dm; if (Object.keys(dc).length) d.c = dc; if (Object.keys(dk).length) d.k = dk;
  return b62Enc(j(d));
}
function textoQR(it, p, n) {
  if (it.modId && db.cfg.etq.qrLink !== false) {
    const c = Math.round(it.cF ?? it.c), l = Math.round(it.lF ?? it.l), e = espDe(it.mat || it.matG) || 0;
    const m = it._mod || ((p && p.ambientes) || []).flatMap(a => a.modulos).find(x => x.id === it.modId);
    if (m && typeof BigInt === 'function') { try { const d = dadosModuloQR(m, p); if (d.length <= 300) return `${URL_APP}#pecad-${n || 0}-${c}-${l}-${e}-${d}`; } catch (err) {} }
    return `${URL_APP}#peca-${p.id}-${it.modId}-${c}-${l}-${e}-${n || 0}`;
  }
  return `${p.nome} | ${it.amb} | ${it.mod} | ${it.nome} | ${it.cF ?? it.c}x${it.lF ?? it.l} mm | ${it.mat}`;
}
function renderEtiqueta() {
  const e = db.cfg.etq, f = FORMATOS_ETQ[e.formato], el = $('#v-etiqueta');
  const esc_ = 3.2; // px por mm na prévia
  const ex = {nome:'Lateral', c:720, l:550, mod:'Balcão da pia', amb:'Cozinha', mat:'MDF 18mm Branco TX', fita:{c:1, l:0}};
  const campos = [['cliente', 'Cliente e projeto'], ['ambiente', 'Ambiente'], ['modulo', 'Módulo'], ['material', 'Material'], ['fita', 'Desenho da fita de borda'], ['chapa', 'Número da peça e da chapa'], ['qr', 'QR code: abre a visão 3D de onde a peça encaixa']];
  el.innerHTML = `<div class="pagina">
    <h1>Personalizar etiqueta</h1>
    <p class="muted">Cada peça cortada recebe uma etiqueta para identificar na montagem. Gere as etiquetas na aba Peças ou Corte de cada projeto.</p>
    <h2>Formato</h2>
    <div class="card">${Object.entries(FORMATOS_ETQ).map(([k, v]) => `<label class="chk"><input type="radio" name="fmt" value="${k}" ${e.formato === k ? 'checked' : ''}>${v.nome}</label>`).join('')}</div>
    <h2>O que aparece</h2>
    <div class="card">${campos.map(([k, r]) => `<label class="chk"><input type="checkbox" data-etq="${k}" ${e[k] ? 'checked' : ''}>${r}</label>`).join('')}</div>
    <h2>Prévia</h2>
    <div class="etq-prev" style="width:${f.w * esc_}px;height:${f.h * esc_}px">
      <div class="tx">
        <b>${ex.nome}</b>
        <span class="md">${ex.c} × ${ex.l} mm</span>
        ${e.modulo || e.ambiente ? `<span>${[e.modulo ? ex.mod : '', e.ambiente ? ex.amb : ''].filter(Boolean).join(' · ')}</span>` : ''}
        ${e.material ? `<span>${ex.mat}</span>` : ''}
        ${e.cliente ? `<span>${esc(projAtual().cliente || 'Cliente')} · ${esc(projAtual().nome)}</span>` : ''}
        ${e.chapa ? `<span>Peça 1 de 48 · Chapa 1</span>` : ''}
      </div>
      ${e.fita ? `<svg width="44" height="28" viewBox="0 0 44 28" aria-label="Fita no comprimento superior" role="img" style="align-self:flex-end"><rect x="2" y="2" width="40" height="24" fill="none" stroke="#999" stroke-width="1"/><path d="M2 2h40" stroke="#000" stroke-width="3"/></svg>` : ''}
      ${e.qr ? qrSVG(textoQR(ex, projAtual()), Math.min(f.h * esc_ - 16, 110)) : ''}
    </div>
    ${e.qr && typeof qrcode !== 'function' ? '<div class="aviso">O gerador de QR code não carregou. As etiquetas sairão sem QR até a conexão voltar.</div>' : ''}
    <p class="muted small">A linha grossa no desenho mostra os lados com fita de borda. O QR code guarda projeto, ambiente, módulo, peça, medidas e material, e pode ser lido por qualquer leitor de QR do celular.</p>
    <div class="acoes so-dl"><button class="btn" id="etqTeste">${IC.etiqueta} Gerar etiquetas de “${esc(projAtual().nome)}”</button></div>
  </div>`;
  el.querySelectorAll('[name="fmt"]').forEach(r => r.addEventListener('change', () => { e.formato = r.value; salvar(); renderEtiqueta(); }));
  el.querySelectorAll('[data-etq]').forEach(c => c.addEventListener('change', () => { e[c.dataset.etq] = c.checked; salvar(); renderEtiqueta(); }));
  $('#etqTeste').addEventListener('click', () => gerarEtiquetas());
}
function gerarEtiquetas() {
  if (!window.jspdf || !CE.libera('Os PDFs')) { toast('O gerador de PDF não carregou. Verifique a conexão.'); return; }
  const p = projAtual(), c = calcular(), e = db.cfg.etq, f = FORMATOS_ETQ[e.formato];
  const lista = [];
  c.grupos.forEach(g => g.chapas.forEach((ch, ci) => ch.pecas.forEach(pc => lista.push({...pc, chapa:ci + 1, matG:g.mat}))));
  if (!lista.length) { toast('Adicione módulos antes de gerar etiquetas'); return; }
  baixar(`Etiquetas ${ascii(p.nome)}.pdf`, etiquetasPDF(lista.map((it, i) => ({...it, _n:i + 1})), p));
}
function etiquetasPDF(lista, p) {
  const e = db.cfg.etq, f = FORMATOS_ETQ[e.formato], {jsPDF} = window.jspdf;
  const doc = f.termica ? new jsPDF({unit:'mm', format:[f.w, f.h], orientation:'landscape'}) : new jsPDF({unit:'mm', format:'a4'});
  const porPag = f.cols * f.rows;
  const mx = f.termica ? 0 : (210 - f.cols * f.w) / 2, my = f.termica ? 0 : (297 - f.rows * f.h) / 2;
  lista.forEach((it, i) => {
    const k = i % porPag;
    if (i > 0 && k === 0) doc.addPage();
    const x = mx + (k % f.cols) * f.w, y = my + Math.floor(k / f.cols) * f.h;
    desenharEtiqueta(doc, x, y, f.w, f.h, it, it._n || i + 1, it._total || lista.length, p, e);
  });
  return doc.output('arraybuffer');
}
function listaEtiquetasModulo(m) {
  const gr = planoDoModulo(m); numerarPlano(gr); const lista = [];
  gr.forEach(g => g.chapas.forEach((ch, ci) => ch.pecas.forEach(pc => lista.push({...pc, modId:m.id, mod:m.nome, chapa:ci + 1, matG:g.mat, _mod:m}))));
  lista.forEach(it => { it._total = lista.length; });
  return lista;
}
function etiquetasModulo(m, sel) {
  if (!window.jspdf || !CE.libera('Os PDFs')) { toast('O gerador de PDF não carregou.'); return; }
  const p = projAtual(), lista = listaEtiquetasModulo(m).filter(it => !sel || sel.has(it._n));
  if (!lista.length) { toast('Nenhuma peça escolhida'); return; }
  baixar(`Etiquetas ${ascii(m.nome)}${sel && lista.length === 1 ? ' peca ' + String(lista[0]._n).padStart(2, '0') : ''}.pdf`, etiquetasPDF(lista, p));
}
function abrirEtiquetaAvulsa(m) {
  const lista = listaEtiquetasModulo(m), sel = new Set();
  document.querySelector('.etq-fundo')?.remove();
  const f = document.createElement('div'); f.className = 'ad-fundo etq-fundo';
  const fechar = () => f.remove();
  const desenhar = () => {
    f.innerHTML = `<div class="ad-modal etq-modal" role="dialog" aria-modal="true" aria-labelledby="etqTit"><div class="ad-cab"><h2 id="etqTit">Etiqueta avulsa</h2><button class="ad-x" aria-label="Fechar">×</button></div>
      <div class="etq-corpo"><p class="muted small">Escolha a peça (ou as peças) para imprimir só a etiqueta dela, por exemplo para repor uma etiqueta perdida. O número é o mesmo do plano de corte e do DXF.</p>
        <label class="etq-todas"><input type="checkbox" id="etqTodas" ${sel.size === lista.length ? 'checked' : ''}> Selecionar todas (${lista.length})</label>
        <div class="etq-lista">${lista.map(it => `<label class="etq-it ${sel.has(it._n) ? 'sel' : ''}"><input type="checkbox" data-etq="${it._n}" ${sel.has(it._n) ? 'checked' : ''}><span class="etq-n">${String(it._n).padStart(2, '0')}</span><span class="etq-t"><b>${esc(it.nome)}</b><small>${fmtN(it.cF ?? it.c, 1)} × ${fmtN(it.lF ?? it.l, 1)} mm · ${esc(String(it.matG).replace('MDF ', ''))} · chapa ${it.chapa}</small></span></label>`).join('')}</div></div>
      <div class="ed-pe"><span class="muted small">${sel.size ? plural(sel.size, 'etiqueta selecionada', 'etiquetas selecionadas') : 'Nenhuma selecionada'}</span><button class="btn sec" id="etqCanc">Cancelar</button><button class="btn ed-ok" id="etqOk" ${sel.size ? '' : 'disabled'}>Baixar etiqueta${sel.size > 1 ? 's' : ''} (PDF)</button></div></div>`;
    f.querySelector('.ad-x').addEventListener('click', fechar); f.querySelector('#etqCanc').addEventListener('click', fechar);
    f.querySelectorAll('[data-etq]').forEach(c => c.addEventListener('change', () => { const n = +c.dataset.etq; c.checked ? sel.add(n) : sel.delete(n); desenhar(); }));
    f.querySelector('#etqTodas').addEventListener('change', e2 => { sel.clear(); if (e2.target.checked) lista.forEach(it => sel.add(it._n)); desenhar(); });
    f.querySelector('#etqOk').addEventListener('click', () => { etiquetasModulo(m, sel); fechar(); });
  };
  f.addEventListener('pointerdown', e2 => { if (e2.target === f) fechar(); });
  document.body.appendChild(f); desenhar();
}
function desenharEtiqueta(doc, x, y, w, h, it, n, total, p, e) {
  const pad = 2.5;
  let qrTam = 0;
  if (e.qr) {
    const q = qrMatriz(textoQR(it, p, n));
    if (q) {
      qrTam = Math.min(h - 2 * pad, w * 0.34);
      const nm = q.getModuleCount(), cel = qrTam / nm, qx = x + w - pad - qrTam, qy = y + pad;
      doc.setFillColor(0, 0, 0);
      for (let r = 0; r < nm; r++) for (let cc = 0; cc < nm; cc++) if (q.isDark(r, cc)) doc.rect(qx + cc * cel, qy + r * cel, cel + 0.01, cel + 0.01, 'F');
    }
  }
  const tw = w - 2 * pad - (qrTam ? qrTam + 2 : 0);
  const escala = h / 37;
  let ty = y + pad + 3.6 * escala;
  const linha = (txt, tam, negrito) => {
    if (ty > y + h - pad) return;
    doc.setFont('helvetica', negrito ? 'bold' : 'normal'); doc.setFontSize(tam);
    doc.text(doc.splitTextToSize(String(txt), tw)[0] || '', x + pad, ty);
    ty += tam * 0.42 + 0.6;
  };
  doc.setTextColor(0, 0, 0);
  linha(it.nome, 10.5 * escala, true);
  linha(`${it.cF} × ${it.lF} mm`, 11 * escala, true);
  if (it.cF !== it.c || it.lF !== it.l) linha(`Corte ${it.c} × ${it.l} mm`, 7 * escala);
  if (e.modulo || e.ambiente) linha([e.modulo ? it.mod : '', e.ambiente ? it.amb : ''].filter(Boolean).join(' · '), 7 * escala);
  if (e.material) linha(it.matG || it.mat, 7 * escala);
  if (e.cliente) linha(`${p.cliente || 'Sem cliente'} · ${p.nome}`, 7 * escala);
  if (e.chapa) linha(`Peça ${n} de ${total} · Chapa ${it.chapa}`, 7 * escala);
  if (e.fita && it.fita && (it.fita.c || it.fita.l)) {
    const fw = 11 * escala, fh = 6.5 * escala, fx = x + pad + tw - fw, fy = y + h - pad - fh;
    doc.setDrawColor(150, 150, 150); doc.setLineWidth(0.2); doc.rect(fx, fy, fw, fh);
    doc.setDrawColor(0, 0, 0); doc.setLineWidth(0.9);
    if (it.fita.c >= 1) doc.line(fx, fy, fx + fw, fy);
    if (it.fita.c >= 2) doc.line(fx, fy + fh, fx + fw, fy + fh);
    if (it.fita.l >= 1) doc.line(fx + fw, fy, fx + fw, fy + fh);
    if (it.fita.l >= 2) doc.line(fx, fy, fx, fy + fh);
    doc.setLineWidth(0.2);
  }
}

/* ---------- 3D ---------- */
let R3 = null, mostrarPortas = true;
const texCache = {}, matCache = {};
function texMadeira(hex) {
  if (texCache[hex]) return texCache[hex];
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
  const g = cv.getContext('2d'); g.fillStyle = hex; g.fillRect(0, 0, 256, 256);
  let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 70; i++) {
    const y = rnd() * 256, a = 0.04 + rnd() * 0.1;
    g.strokeStyle = rnd() > 0.5 ? `rgba(60,35,15,${a})` : `rgba(255,240,220,${a * 0.7})`;
    g.lineWidth = 0.6 + rnd() * 2.2; g.beginPath(); g.moveTo(0, y);
    for (let x = 0; x <= 256; x += 32) g.lineTo(x, y + Math.sin(x / 40 + i) * 3 * rnd());
    g.stroke();
  }
  const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return texCache[hex] = t;
}
function matCor(nome, escurecer = 0) {
  const k = nome + escurecer;
  if (matCache[k]) return matCache[k];
  const c = CORES[nome] || CORES['Branco TX'];
  const col = new THREE.Color(c.hex); if (escurecer) col.multiplyScalar(1 - escurecer);
  const m = new THREE.MeshStandardMaterial({color: c.madeira ? new THREE.Color(1, 1, 1).multiplyScalar(1 - escurecer) : col, roughness: 0.72, metalness: 0});
  if (c.madeira) m.map = texMadeira(c.hex);
  return matCache[k] = m;
}
function init3D() {
  if (R3) return R3;
  const box = $('#viewer');
  if (typeof THREE === 'undefined') {
    if (!box.querySelector('.falha')) box.insertAdjacentHTML('beforeend', '<div class="falha">A visualização 3D não carregou. Verifique a conexão e abra de novo.</div>');
    return null;
  }
  let renderer;
  try { renderer = new THREE.WebGLRenderer({antialias:true, preserveDrawingBuffer:true}); }
  catch (e) { box.insertAdjacentHTML('beforeend', '<div class="falha">Este aparelho não conseguiu abrir o 3D.</div>'); return null; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  box.prepend(renderer.domElement);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(38, 1.6, 0.01, 100);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8c8478, 0.8));
  const d1 = new THREE.DirectionalLight(0xffffff, 0.7); d1.position.set(2.5, 4, 5); scene.add(d1);
  const d2 = new THREE.DirectionalLight(0xffffff, 0.25); d2.position.set(-3, 2, 2); scene.add(d2);
  const orb = {theta:0.45, phi:1.22, r:4, tgt:new THREE.Vector3(0, 0.9, 0)};
  R3 = {renderer, scene, cam, orb, raiz:null, pend:false, larg:1000, alt:800};
  const el = renderer.domElement, pts = new Map(); let pinch0 = 0, r0 = 0;
  el.addEventListener('pointerdown', e => {
    el.setPointerCapture(e.pointerId); pts.set(e.pointerId, {x:e.clientX, y:e.clientY});
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y) || 1; r0 = orb.r; }
  });
  el.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return;
    const prev = pts.get(e.pointerId), cur = {x:e.clientX, y:e.clientY}; pts.set(e.pointerId, cur);
    if (pts.size === 1) { orb.theta -= (cur.x - prev.x) * 0.008; orb.phi = clamp(orb.phi - (cur.y - prev.y) * 0.006, 0.25, 1.56); }
    else if (pts.size === 2) { const [a, b] = [...pts.values()]; orb.r = clamp(r0 * pinch0 / (Math.hypot(a.x - b.x, a.y - b.y) || 1), 0.6, 25); }
    pedirRender();
  });
  const solta = e => pts.delete(e.pointerId);
  el.addEventListener('pointerup', solta); el.addEventListener('pointercancel', solta);
  el.addEventListener('wheel', e => { e.preventDefault(); orb.r = clamp(orb.r * Math.exp(e.deltaY * 0.0012), 0.6, 25); pedirRender(); }, {passive:false});
  new ResizeObserver(() => redimensionar()).observe(box);
  return R3;
}
function redimensionar() {
  if (!R3) return;
  const box = $('#viewer'), w = box.clientWidth, h = box.clientHeight;
  if (!w || !h) return;
  R3.renderer.setSize(w, h, false); R3.cam.aspect = w / h; R3.cam.updateProjectionMatrix(); pedirRender();
}
function posicionarCamera() {
  const {cam, orb} = R3;
  cam.position.set(orb.tgt.x + orb.r * Math.sin(orb.phi) * Math.sin(orb.theta), orb.tgt.y + orb.r * Math.cos(orb.phi), orb.tgt.z + orb.r * Math.sin(orb.phi) * Math.cos(orb.theta));
  cam.lookAt(orb.tgt);
}
function pedirRender() {
  if (!R3 || R3.pend) return; R3.pend = true;
  requestAnimationFrame(() => { R3.pend = false; posicionarCamera(); R3.renderer.render(R3.scene, R3.cam); });
}
function caixa(g, w, h, d, x, y, z, mat, contorno = true) {
  if (w <= 0 || h <= 0 || d <= 0) return;
  const geo = new THREE.BoxGeometry(w, h, d);
  const me = new THREE.Mesh(geo, mat); me.position.set(x, y, z); g.add(me);
  if (contorno) {
    const ln = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({color:0x1e272d, transparent:true, opacity:0.28}));
    ln.position.copy(me.position); g.add(ln);
  }
}
const matPux = () => matCache.__pux ||= new THREE.MeshStandardMaterial({color:0x3a3d40, metalness:0.6, roughness:0.35});
function meshCantoL(m, cfg, g0, mc, mf) {
  cfg = cfgModulo(m, cfg);
  const hR = cfg._rodape ? cfg._rodape.h : 0, g = new THREE.Group(); g.position.y = hR; g0.add(g);
  if (hR) { const fr = cfg.recuoRodape; caixa(g0, m.L - m.P, hR, +m.esp, m.P + (m.L - m.P) / 2, hR / 2, m.P - fr, mc); caixa(g0, +m.esp, hR, m.L2 - m.P, m.P - fr, hR / 2, m.P + (m.L2 - m.P) / 2, mc); }
  m = {...m, A:m.A - hR};
  const t = +m.esp, L = m.L, L2 = m.L2, A = m.A, P = m.P, ef = cfg.espFundo;
  // braço A: x de 0 a L, z de 0 a P | braço B: x de 0 a P, z de P a L2
  caixa(g, t, A, P, L - t / 2, A / 2, P / 2, mc);                 // lateral do fim do braço A
  caixa(g, P, A, t, P / 2, A / 2, L2 - t / 2, mc);                // lateral do fim do braço B
  [t / 2, A - t / 2].forEach(y => {
    caixa(g, L - t, t, P, (L - t) / 2, y, P / 2, mc);
    caixa(g, P, t, L2 - P - t, P / 2, y, P + (L2 - P - t) / 2, mc);
  });
  for (let i = 0; i < m.prat; i++) {
    const y = t + (A - 2 * t) * (i + 1) / (m.prat + 1);
    caixa(g, L - t, t, P - cfg.recuoPrat, (L - t) / 2, y, (P - cfg.recuoPrat) / 2, mc);
    caixa(g, P - cfg.recuoPrat, t, L2 - P - t, (P - cfg.recuoPrat) / 2, y, P + (L2 - P - t) / 2, mc);
  }
  if (m.fundo) { caixa(g, L - 4, A - 4, ef, L / 2, A / 2, -ef / 2, matCor(m.cor, 0.12), false); caixa(g, ef, A - 4, L2 - 4, -ef / 2, A / 2, L2 / 2, matCor(m.cor, 0.12), false); }
  if (!mostrarPortas) return g0;
  const r = gerarModulo({...m, A:m.A + hR}, cfg).cantoL, yc = cfg.descBase + r.h / 2;
  caixa(g, r.wA, r.h, t, L - cfg.descLaterais - r.wA / 2, yc, P + t / 2 + 1, mf);
  caixa(g, t, r.h, r.wB, P + t / 2 + 1, yc, L2 - cfg.descLaterais - r.wB / 2, mf);
  return g0;
}
function moduloMesh(m, cfg) {
  const kind = kindDe(m.tipo);
  if (['avulsa', 'gaveta', 'baseAv', 'tamburato', 'armacaoAv', 'tempero'].includes(kind)) return null;
  const g = new THREE.Group(), t = +m.esp, L = m.L, P = m.P, mc = matCor(m.cor), mf = matCor(m.corFrente);
  let A = m.A;
  if (kind === 'nichoDec') {
    const formas = nichoFormas(m), pd = P - (m.fundo ? 6 : 0), z0 = m.fundo ? 6 : 0;
    formas.forEach(f => {
      if (f.zig) { f.placas.forEach(pl => caixa(g, pl.w, pl.h, P, pl.x + pl.w / 2, pl.y + pl.h / 2, P / 2, mc)); return; }
      if (f.ret) {
        const bB = (m.posBaseM || 'baixo') === 'baixo', tC = (m.posTopoM || 'cima') === 'cima', wb = bB ? f.w : f.w - 2 * t, wt = tC ? f.w : f.w - 2 * t;
        const yL0 = f.y + (bB ? t : 0), yL1 = f.y + f.h - (tC ? t : 0);
        caixa(g, wb, t, pd, f.x + f.w / 2, f.y + t / 2, z0 + pd / 2, mc); caixa(g, wt, t, pd, f.x + f.w / 2, f.y + f.h - t / 2, z0 + pd / 2, mc);
        caixa(g, t, yL1 - yL0, pd, f.x + t / 2, (yL0 + yL1) / 2, z0 + pd / 2, mc); caixa(g, t, yL1 - yL0, pd, f.x + f.w - t / 2, (yL0 + yL1) / 2, z0 + pd / 2, mc);
        (f.divs || []).forEach(dv => caixa(g, dv.w, dv.h, pd, f.x + dv.x + dv.w / 2, f.y + dv.y + dv.h / 2, z0 + pd / 2, mc));
      } else {
        const n = f.pts.length;
        f.pts.forEach((p, i) => { const qn = f.pts[(i + 1) % n], dx = qn[0] - p[0], dy = qn[1] - p[1], len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len;
          const me = new THREE.Mesh(new THREE.BoxGeometry(len, t, pd), mc); me.position.set((p[0] + qn[0]) / 2 + nx * t / 2, (p[1] + qn[1]) / 2 + ny * t / 2, z0 + pd / 2); me.rotation.z = Math.atan2(dy, dx); g.add(me);
          const ar = new THREE.LineSegments(new THREE.EdgesGeometry(me.geometry), new THREE.LineBasicMaterial({color:0x3a3f44})); ar.position.copy(me.position); ar.rotation.copy(me.rotation); g.add(ar); });
      }
      if (m.fundo) { const sh = new THREE.Shape(f.pts.map(p => new THREE.Vector2(p[0], p[1]))), me = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, {depth:6, bevelEnabled:false}), mc); g.add(me); }
    });
    return g;
  }
  if (kind === 'painel') {
    const G = geoPainel(m, db.cfg), esc2 = matCor(m.corFrente, 0.4), mr = matCor(m.cor), z0 = G.prof;
    if (G.tipoA !== 'sem') {
      const H = G.yT, W = G.xR - G.xL;
      if (G.tipoA === 'caixa') {
        [G.xL + G.eA / 2, G.xR - G.eA / 2].forEach(x => caixa(g, G.eA, H, G.lt, x, H / 2, G.lt / 2, mr));
        if (G.cima) caixa(g, W - 2 * G.eA, G.eA, G.lt, G.xL + W / 2, H - G.eA / 2, G.lt / 2, mr);
        if (G.baixo) caixa(g, W - 2 * G.eA, G.eA, G.lt, G.xL + W / 2, G.eA / 2, G.lt / 2, mr);
      } else {
        [G.xL + G.lt / 2, G.xR - G.lt / 2].forEach(x => caixa(g, G.lt, H, G.eA, x, H / 2, G.eA / 2, mr));
        if (G.cima) caixa(g, W - 2 * G.lt, G.lt, G.eA, G.xL + W / 2, H - G.lt / 2, G.eA / 2, mr);
        if (G.baixo) caixa(g, W - 2 * G.lt, G.lt, G.eA, G.xL + W / 2, G.lt / 2, G.eA / 2, mr);
      }
    }
    const tB = G.est === 'ripaLarga' ? G.tP : t;
    for (let i = 0; i < G.nDiv; i++) caixa(g, G.wDiv - (G.nDiv > 1 ? 1.5 : 0), A, tB, G.wDiv * i + G.wDiv / 2, A / 2, z0 + tB / 2, mf);
    G.ripas.forEach(r => caixa(g, r.w, A, G.tR, r.x + r.w / 2, A / 2, z0 + tB + G.tR / 2, mf));
    G.vX.forEach(x => caixa(g, 4, A, 1, x, A / 2, z0 + t + 0.5, esc2, false));
    G.hY.forEach(y => caixa(g, L, 4, 1, L / 2, y, z0 + t + 0.5, esc2, false));
    return g;
  }
  if (kind === 'mesa') {
    const em = TIPOS[m.tipo]?.emL, hL = A - t;
    caixa(g, L, t, P, L / 2, A - t / 2, P / 2, mc);
    caixa(g, t, hL, P, t / 2, hL / 2, P / 2, mc);
    const dR = (cfgModulo(m, db.cfg)._mesa || {}).dist ?? 100;
    caixa(g, L - 2 * t, 300, t, L / 2, A - t - 150, dR + t / 2, mc);
    if (em) {
      const L2 = m.L2;
      caixa(g, P, t, L2 - P, L - P / 2, A - t / 2, P + (L2 - P) / 2, mc);
      caixa(g, P, hL, t, L - P / 2, hL / 2, L2 - t / 2, mc);
      caixa(g, t, 300, L2 - P - t, L - P + t / 2, A - t - 150, P + (L2 - P - t) / 2, mc);
      caixa(g, t, hL, P - 2 * t, L - t / 2, hL / 2, P / 2, mc);
    } else caixa(g, t, hL, P, L - t / 2, hL / 2, P / 2, mc);
    return g;
  }
  if (kind === 'cama') {
    caixa(g, t, A, P, t / 2, A / 2, P / 2, mc); caixa(g, t, A, P, L - t / 2, A / 2, P / 2, mc);
    caixa(g, L - 2 * t, A, t, L / 2, A / 2, t / 2, mc); caixa(g, L - 2 * t, A, t, L / 2, A / 2, P - t / 2, mc);
    caixa(g, L - 2 * t, A - t, t, L / 2, (A - t) / 2, P / 2, mc);
    if (TIPOS[m.tipo]?.casal) caixa(g, t, A - t, P - 2 * t, L / 2, (A - t) / 2, P / 2, mc);
    if (m.estrado !== false) caixa(g, L - 2 * t, t, P - 2 * t, L / 2, A - t / 2, P / 2, mc);
    return g;
  }
  if (kind === 'cantoL') return meshCantoL(m, cfg, g, mc, mf);
  if (kind === 'torre') {
    const T = TIPOS[m.tipo], dv = cfg.descVaos, wF = L - 2 * cfg.descLaterais, zf = P + t / 2 + 1, Li = L - 2 * t;
    caixa(g, t, A, P, t / 2, A / 2, P / 2, mc); caixa(g, t, A, P, L - t / 2, A / 2, P / 2, mc);
    caixa(g, Li, t, P, L / 2, A - t / 2, P / 2, mc);
    if (T.geladeira) {
      const hN = m.nichoSup || 400; caixa(g, Li, t, P, L / 2, A - hN + t / 2, P / 2, mc);
      if (m.portas && mostrarPortas) { const n = m.portas, w = (wF - dv * (n - 1)) / n, h = hN - cfg.descTopo - dv / 2; for (let i = 0; i < n; i++) caixa(g, w, h, t, cfg.descLaterais + w / 2 + i * (w + dv), A - cfg.descTopo - h / 2, zf, mf); }
      return g;
    }
    const y1 = m.altInf ?? 800, y2 = y1 + (m.altForno || 600), y3 = y2 + (m.altMicro || 450);
    caixa(g, Li, t, P, L / 2, t / 2, P / 2, mc);
    [y1, y2, y3].forEach(y => { if (y > t) caixa(g, Li, t, P, L / 2, y - t / 2, P / 2, mc); });
    const esc = matCor('Preto Fosco');
    caixa(g, Li - 20, (m.altForno || 600) - t - 20, 10, L / 2, y1 + (m.altForno || 600) / 2, P - 30, esc, false);
    caixa(g, Li - 60, (m.altMicro || 450) - t - 60, 10, L / 2, y2 + (m.altMicro || 450) / 2, P - 60, esc, false);
    if (!mostrarPortas) return g;
    if (y1 > 150) caixa(g, wF, y1 - cfg.descBase - dv / 2, t, L / 2, cfg.descBase + (y1 - cfg.descBase - dv / 2) / 2, zf, mf);
    if (A - y3 > 150) { const h = A - y3 - cfg.descTopo - dv / 2; caixa(g, wF, h, t, L / 2, A - cfg.descTopo - h / 2, zf, mf); }
    return g;
  }
  const r = gerarModulo(m, cfg), ef = cfg.espFundo;
  cfg = cfgModulo(m, cfg);
  const tf = +(m.espFrente || m.esp), tl = cfg._lateralDupla ? 2 * t : t;
  const RD = cfg._rodape;
  if (RD) {
    const hR = RD.h, fr = cfg.recuoRodape, wR = RD.lat === 'chao' ? L - 2 * t : L, mr = matCor(m.cor);
    caixa(g, wR, hR, RD.espAcab || t, L / 2, hR / 2, P - fr - (RD.espAcab || t) / 2, mr);
    if (RD.acab === 'todos' && RD.lat !== 'chao') { caixa(g, RD.espAcab || t, hR, P - fr, (RD.espAcab || t) / 2, hR / 2, (P - fr) / 2, mr); caixa(g, RD.espAcab || t, hR, P - fr, L - (RD.espAcab || t) / 2, hR / 2, (P - fr) / 2, mr); }
    if (RD.lat === 'chao') { caixa(g, t, hR, P, t / 2, hR / 2, P / 2, mc); caixa(g, t, hR, P, L - t / 2, hR / 2, P / 2, mc); }
    m = {...m, A:m.A - hR}; A = m.A;
  }
  const rod = (RD ? RD.h : 0) + (RD ? 0 : alturaReguas(m, cfg)), aL = cfg.afastReguaLat;
  const c = new THREE.Group(); c.position.y = rod; g.add(c);
  if (rod && !RD) { caixa(g, L - 2 * aL, rod, t, L / 2, rod / 2, P - cfg.recuoRodape - t / 2, mc); caixa(g, L - 2 * aL, rod, t, L / 2, rod / 2, cfg.afastReguaFundo + t / 2, mc); }
  const pT = P + t + cfg.folgaTamp, hT = A + rod;
  if (m.tamp === 'esq' || m.tamp === 'ambos') caixa(g, t, hT, pT, -t / 2, hT / 2, pT / 2, mf);
  if (m.tamp === 'dir' || m.tamp === 'ambos') caixa(g, t, hT, pT, L + t / 2, hT / 2, pT / 2, mf);
  const lt = cfg.largTravessa, temBase = m.aberto !== 'base', temTopo = m.aberto !== 'topo';
  const bB = cfg._posBase === 'baixo' && temBase, tC = cfg._posTopo === 'cima' && temTopo;
  const wBase = bB ? L : L - 2 * tl, wTopo = tC ? L : L - 2 * tl;
  const y0 = bB ? t : 0, hL = A - y0 - (tC ? t : 0);
  caixa(c, tl, hL, P, tl / 2, y0 + hL / 2, P / 2, mc); caixa(c, tl, hL, P, L - tl / 2, y0 + hL / 2, P / 2, mc);
  if (temBase) caixa(c, wBase, t, P, L / 2, t / 2, P / 2, mc);
  const rr = cfg._reguasReforco, ar = cfg._altRegua || lt, zr = t / 2 + 4;
  if (rr === 'horizontais' || rr === 'topo') caixa(c, L - 2 * tl, ar, t, L / 2, A - t - ar / 2, zr, mc);
  if (rr === 'horizontais' || rr === 'baixo') caixa(c, L - 2 * tl, ar, t, L / 2, t + ar / 2, zr, mc);
  if (rr === 'verticais') { const hv = A - 2 * t; caixa(c, ar, hv, t, tl + ar / 2, A / 2, zr, mc); caixa(c, ar, hv, t, L - tl - ar / 2, A / 2, zr, mc); }
  if (cfg._maoAmiga === 'com') { const lm = cfg._largMao || lt; caixa(c, L - 2 * tl, lm, t, L / 2, A - t - lm / 2 - (rr === 'horizontais' || rr === 'topo' ? ar : 0), t / 2 + 4, mc); }
  if (!temTopo) {}
  else if (m.topo === 'travessas') { caixa(c, wTopo, t, lt, L / 2, A - t / 2, P - lt / 2, mc); caixa(c, wTopo, t, lt, L / 2, A - t / 2, lt / 2, mc); }
  else if (m.topo === 'reguaEmPe') { caixa(c, wTopo, lt, t, L / 2, A - lt / 2, P - t / 2, mc); caixa(c, wTopo, t, lt, L / 2, A - t / 2, lt / 2, mc); }
  else caixa(c, wTopo, t, P, L / 2, A - t / 2, P / 2, mc);
  const tfu = cfg.tipoFundo, temFundo = m.fundo && tfu !== 'nenhum', enc = tfu === 'encaixado';
  if (temFundo) {
    if (tfu === 'sobreposto') caixa(c, L - 4, A - 4, ef, L / 2, A / 2, -ef / 2, matCor(m.cor, 0.12), false);
    else caixa(c, L - 2 * t, A - 2 * t, ef, L / 2, A / 2, (tfu === 'rebaixo' ? 0 : cfg.recuoRasgoLat) + ef / 2, matCor(m.cor, 0.12), false);
  }
  const temPortas = r.frentes.some(f => f.tipo === 'porta');
  const topoInt = A - t - (temPortas ? r.hGav : 0), baseInt = t;
  const pp = P - cfg.recuoPrat - (!temFundo ? 0 : enc ? cfg.recuoRasgoLat + ef + cfg.vaoRasgoMovel : tfu === 'interno' ? cfg.recuoRasgoLat + ef : tfu === 'rebaixo' ? ef : 0);
  const yb = temBase ? t : 0, pd = pp + cfg.recuoPrat, LD3 = layoutDiv(arvoreDiv(m), tl, yb, L - 2 * tl, A - yb - (temTopo ? t : 0), t, 'r');
  LD3.vert.forEach(d => { const dd = d.rec ? pp : pd; caixa(c, d.w, d.h, dd, d.x + d.w / 2, d.y + d.h / 2, P - (d.rec ? cfg.recuoPrat : 0) - dd / 2, mc); });
  {
    const arv3 = arvoreDiv(m), zf3 = P + tf / 2;
    LD3.vaos.forEach(v => { const it = (noDiv(arv3, v.cam) || {}).int; if (!it) return; const n = Math.max(1, it.n || 1);
      if (it.k === 'gaveteiro' && mostrarPortas) { const hf = (v.h - 6 - 3 * (n - 1)) / n; for (let i = 0; i < n; i++) caixa(c, v.w - 6, hf, tf, v.x + v.w / 2, v.y + 3 + i * (hf + 3) + hf / 2, P - tf / 2, mf); }
      if (it.k === 'cabideiro') { const tb = new THREE.Mesh(new THREE.CylinderGeometry(12, 12, v.w - 10, 12), matCor('Alumínio') || mc); tb.rotation.z = Math.PI / 2; tb.position.set(v.x + v.w / 2, v.y + v.h - 70, P / 2); c.add(tb); }
    });
    if (mostrarPortas) [...LD3.vaos, ...Object.entries(LD3.nos || {}).map(([cam, b]) => ({cam, ...b}))].forEach(v => {
      const pt = (noDiv(arv3, v.cam) || {}).porta; if (!pt) return; const n = Math.max(1, pt.n || 1), gp = 3, x0 = v.x - t / 2 + 2, y00 = v.y - t / 2 + 2, W0 = v.w + t - 4, H0 = v.h + t - 4;
      if (pt.cat === 'bascula') { const h = (H0 - gp * (n - 1)) / n; for (let i = 0; i < n; i++) caixa(c, W0, h, tf, x0 + W0 / 2, y00 + i * (h + gp) + h / 2, zf3, mf); }
      else if (pt.cat === 'correr') { const tr = 20, w = (W0 + (n - 1) * tr) / n; for (let i = 0; i < n; i++) caixa(c, w, H0, tf, x0 + i * (w - tr) + w / 2, y00 + H0 / 2, zf3 + (i % 2) * tf, mf); }
      else { const w = (W0 - gp * (n - 1)) / n; for (let i = 0; i < n; i++) caixa(c, w, H0, tf, x0 + i * (w + gp) + w / 2, y00 + H0 / 2, zf3, mf); }
    });
  }
  LD3.horiz.forEach(d => { if (d.tp === 'fixa') caixa(c, d.w, d.h, pd, d.x + d.w / 2, d.y + d.h / 2, P - pd / 2, mc); else caixa(c, d.w - cfg.folgaPrat, d.dup ? d.h : (cfg._espPrat || t), pp, d.x + d.w / 2, d.y + d.h / 2, P - cfg.recuoPrat - pp / 2, mc); });
  const gi = temPortas ? (m.gavInt || 0) : 0;
  if (gi > 0) {
    const af = cfg.largAfastador, corr = corredica(P, cfg), cw = L - 2 * t - 2 * af - cfg.folgaCorredica;
    const branco = matCor('Branco TX');
    caixa(c, af, 160 * gi, corr, t + af / 2, t + 80 * gi, P - corr / 2, mc);
    caixa(c, af, 160 * gi, corr, L - t - af / 2, t + 80 * gi, P - corr / 2, mc);
    for (let i = 0; i < gi; i++) caixa(c, cw, 100, corr - 10, L / 2, t + 20 + 50 + i * 160, P - corr / 2 - 5, branco);
  }
  if (!mostrarPortas) return g;
  const emb = m.frente === 'embutida';
  const zf = emb ? P - tf / 2 : P + tf / 2 + 1, barra = cfg.puxador === 'barra';
  const nPortas = r.frentes.filter(f => f.tipo === 'porta').length;
  let iPorta = 0;
  r.frentes.forEach(f => {
    const cx = f.x + f.w / 2, cy = f.y + f.h / 2;
    if (f.correr) {
      const z = f.correr === 'suspenso' ? P + tf / 2 + 6 + f.trilho * (tf + 6) : P - 25 - tf / 2 - f.trilho * (tf + 6);
      caixa(c, f.w, f.h, tf, cx, cy, z, mf);
      return;
    }
    caixa(c, f.w, f.h, tf, cx, cy, zf, mf);
    if (!barra) return;
    if (f.tipo === 'gaveta') caixa(c, Math.min(160, f.w * 0.4), 12, 18, cx, f.y + f.h - Math.min(45, f.h / 3), zf + tf / 2 + 9, matPux(), false);
    else {
      const dir = nPortas === 1 ? true : (iPorta % 2 === 0); iPorta++;
      const px = dir ? f.x + f.w - 35 : f.x + 35, ph = Math.min(220, f.h * 0.35);
      const py = m.pos === 'parede' ? f.y + 30 + ph / 2 : f.y + f.h - 30 - ph / 2;
      caixa(c, 12, ph, 18, px, py, zf + tf / 2 + 9, matPux(), false);
    }
  });
  return g;
}
function limparGrupo(o) { o.traverse(n => { if (n.geometry) n.geometry.dispose(); if (n.isLineSegments && n.material) n.material.dispose(); }); }
function montarCena(enquadrar = false) {
  const r = init3D(); if (!r) return;
  const p = projAtual(), a = ambAtual(), cfg = db.cfg;
  const sel = $('#sel3dAmb');
  sel.innerHTML = p.ambientes.map(x => `<option value="${x.id}" ${x.id === a.id ? 'selected' : ''}>${esc(x.nome)}</option>`).join('');
  $('#amb3dWrap').hidden = p.ambientes.length < 2;
  redimensionar();
  const chave = p.id + a.id;
  const novaCena = !r.raiz || r.chave !== chave;
  if (r.raiz) { r.scene.remove(r.raiz); limparGrupo(r.raiz); }
  const raiz = new THREE.Group(); raiz.scale.setScalar(0.001);
  let xc = 0, xp = 0, maxA = 0;
  let avulsas = 0;
  a.modulos.forEach(m => {
    const mg = moduloMesh(m, cfg);
    if (!mg) { avulsas++; return; }
    const rod = alturaReguas(m, cfg), te = (m.tamp === 'esq' || m.tamp === 'ambos') ? +m.esp : 0, tw = larguraTamp(m);
    if (m.pos === 'parede') { mg.position.set(xp + te, m.elev, 0); xp += m.L + tw; maxA = Math.max(maxA, m.elev + m.A); }
    else { mg.position.set(xc + te, 0, 0); xc += m.L + tw; maxA = Math.max(maxA, m.A + rod); }
    raiz.add(mg);
  });
  const larg = Math.max(xc, xp, 600);
  raiz.children.forEach(c => c.position.x -= larg / 2);
  const altParede = Math.max(2600, maxA + 200);
  const cena = getComputedStyle(document.documentElement).getPropertyValue('--scene').trim() || '#EEF0EE';
  r.scene.background = new THREE.Color(cena);
  const escuro = new THREE.Color(cena).getHSL({}).l < 0.4;
  const parede = new THREE.Mesh(new THREE.PlaneGeometry(larg + 1600, altParede), new THREE.MeshStandardMaterial({color: escuro ? 0x31383c : 0xf4f2ee, roughness:1}));
  parede.position.set(0, altParede / 2, -cfg.espFundo - 2); raiz.add(parede);
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(larg + 1600, 2400), new THREE.MeshStandardMaterial({color: escuro ? 0x2a2f33 : 0xd9d4cb, roughness:1}));
  piso.rotation.x = -Math.PI / 2; piso.position.set(0, 0, 1200 - cfg.espFundo - 2); raiz.add(piso);
  r.scene.add(raiz); r.raiz = raiz; r.chave = chave; r.larg = larg; r.alt = maxA;
  if (novaCena || enquadrar) enquadrarVista(larg, maxA);
  $('#info3d').textContent = a.modulos.length ? `${a.nome}: largura total ${fmtN(larg)} mm${avulsas ? `. ${plural(avulsas, 'parte avulsa', 'partes avulsas')} fora do 3D` : ''}` : `Nenhum módulo em ${a.nome}`;
  pedirRender();
}
$('#sel3dAmb').addEventListener('change', e => { projAtual().ambAtual = e.target.value; salvar(); montarCena(true); });
function enquadrarVista(larg, alt) {
  const o = R3.orb, L = larg / 1000, A = Math.max(alt, 700) / 1000;
  o.tgt.set(0, A / 2, 0.25);
  const fov = R3.cam.fov * Math.PI / 180, aspect = R3.cam.aspect || 1;
  const distV = (A / 2 + 0.3) / Math.tan(fov / 2), distH = (L / 2 + 0.3) / (Math.tan(fov / 2) * aspect);
  o.r = clamp(Math.max(distV, distH) * 1.1, 1.2, 22); o.theta = 0.45; o.phi = 1.25;
}
$('#btnPortas').addEventListener('click', e => { mostrarPortas = !mostrarPortas; e.target.textContent = mostrarPortas ? 'Ocultar portas' : 'Mostrar portas'; montarCena(); });
$('#btnCentralizar').addEventListener('click', () => montarCena(true));
$('#btnAmb3D').addEventListener('click', () => abrirAmb3D());
function capturar(w, h, claro, tipo = 'image/jpeg', qual = 0.9) {
  const r = init3D(); if (!r) return null;
  montarCena();
  const bg = r.scene.background, orbAnt = {...r.orb, tgt:r.orb.tgt.clone()};
  if (claro) r.scene.background = new THREE.Color('#F4F5F3');
  r.renderer.setPixelRatio(1); r.renderer.setSize(w, h, false); r.cam.aspect = w / h; r.cam.updateProjectionMatrix();
  enquadrarVista(r.larg, r.alt);
  posicionarCamera(); r.renderer.render(r.scene, r.cam);
  const url = r.renderer.domElement.toDataURL(tipo, qual);
  r.scene.background = bg; Object.assign(r.orb, orbAnt);
  r.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  redimensionar();
  return url;
}
function atualizarThumb() {
  const p = projAtual(); if (!p || typeof THREE === 'undefined') return;
  try { const u = capturar(480, 300, true, 'image/jpeg', 0.72); if (u) { p.thumb = u; salvar(); } } catch (e) {}
}
function dataURLparaBytes(u) {
  const b = atob(u.split(',')[1]), a = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
  return a;
}
$('#btnImagem').addEventListener('click', () => {
  const u = capturar(1600, 1000, false); if (!u) return;
  baixar(`${ascii(projAtual().nome)} ${ascii(ambAtual().nome)} 3D.jpg`, dataURLparaBytes(u));
});


/* ---------- Ambiente 3D (tela cheia, estilo Marcenaria Diferente) ---------- */
const A3 = {R:null, sel:null, ferr:'sel', raioX:false, portas:true, arestas:true, dist:true, paineis:{mod:true, most:false, amb:false, dec:false}, hist:[], fut:[], grupos:new Map()};
function item3D(id) { const a = ambAtual(); return a.modulos.find(x => x.id === id) || (a.decor || []).find(x => x.id === id); }
function ehDecor(it) { return !!(it && it.dk); }
function y0Item(it) { return ehDecor(it) ? (it.y || 0) : it.pos === 'parede' ? (it.elev || 0) : 0; }
function amb3dAberto() { const el = $('#a3'); return !!el && !el.hidden; }
function salaDe(a) {
  if (!a.sala) a.sala = {L:5000, P:5000, H:2900, piso:'madeira', parede:'#EDEDEA'};
  const S = a.sala;
  if (S.paredes === undefined) S.paredes = true;
  if (!S.teto) S.teto = '#F2F2F0';
  if (!S.muros) S.muros = {fundo:true, frente:true, esq:true, dir:true};
  if (!S.espParede) S.espParede = 120;
  return S;
}
const TEX_CACHE = {};
function texturaPiso(tipo) {
  const c = canvasPiso(tipo);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; t.anisotropy = 4;
  return t;
}
function canvasPiso(tipo) {
  if (TEX_CACHE[tipo]) return TEX_CACHE[tipo];
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); TEX_CACHE[tipo] = c;
  if (/^#/.test(tipo)) { g.fillStyle = tipo; g.fillRect(0, 0, 512, 512); return c; }
  if (tipo === 'porcelanato' || tipo === 'cimento') {
    g.fillStyle = tipo === 'cimento' ? '#B9B6B0' : '#E6E3DD'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${tipo === 'cimento' ? '90,88,84' : '170,165,158'},${Math.random() * 0.08})`; g.fillRect(Math.random() * 512, Math.random() * 512, 2 + Math.random() * 6, 2 + Math.random() * 6); }
    if (tipo === 'porcelanato') { g.strokeStyle = 'rgba(150,145,138,.6)'; g.lineWidth = 2; g.strokeRect(1, 1, 510, 510); }
  } else {
    const base = tipo === 'madeiraEscura' ? [92, 64, 44] : tipo === 'madeiraCinza' ? [128, 122, 114] : tipo === 'carvalho' ? [176, 142, 100] : [150, 116, 84];
    const tabua = 64;
    for (let y = 0; y < 512; y += tabua) {
      let x = -Math.random() * 300;
      while (x < 512) {
        const comp = 180 + Math.random() * 260, v = (Math.random() - 0.5) * 34;
        g.fillStyle = `rgb(${base[0] + v},${base[1] + v * 0.8},${base[2] + v * 0.6})`; g.fillRect(x, y, comp, tabua);
        for (let k = 0; k < 14; k++) { g.strokeStyle = `rgba(40,25,15,${0.05 + Math.random() * 0.1})`; g.lineWidth = 1; g.beginPath(); const yy = y + Math.random() * tabua; g.moveTo(x, yy); g.bezierCurveTo(x + comp * 0.3, yy + (Math.random() - 0.5) * 6, x + comp * 0.7, yy + (Math.random() - 0.5) * 6, x + comp, yy + (Math.random() - 0.5) * 4); g.stroke(); }
        g.fillStyle = 'rgba(30,20,12,.35)'; g.fillRect(x, y, 2, tabua);
        x += comp;
      }
      g.fillStyle = 'rgba(30,20,12,.4)'; g.fillRect(0, y, 512, 2);
    }
  }
  return c;
}
function abrirAmb3D() {
  if (!CE.libera('O Ambiente 3D')) return;
  if (typeof THREE === 'undefined') { toast('O 3D não carregou. Verifique a conexão.'); return; }
  let el = $('#a3');
  if (!el) { el = document.createElement('div'); el.id = 'a3'; el.className = 'a3'; document.body.appendChild(el); montarUIAmb3D(el); }
  el.hidden = false; document.body.style.overflow = 'hidden';
  A3.sel = null; A3.hist = []; A3.fut = [];
  if (!A3.R) initAmb3D();
  montarAmb3D(true);
}
function fecharAmb3D() { const el = $('#a3'); if (el) el.hidden = true; document.body.style.overflow = ''; mudou(); }
const IC3 = {
  dec:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 11a2 2 0 0 1 2 2v2h10v-2a2 2 0 1 1 4 0v5h-2v2h-2v-2H7v2H5v-2H3v-5a2 2 0 0 1 2-2zm2-6h10a3 3 0 0 1 3 3v1.2A3.5 3.5 0 0 0 15.5 12v1h-7v-1A3.5 3.5 0 0 0 4 9.2V8a3 3 0 0 1 3-3z"/></svg>',
  mod:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M4 5l7-2v18l-7-2z"/><path d="M11 3l9 2v14l-9 2"/><path d="M14 9v2"/></svg>',
  amb:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="1"/><path d="M3 12h7M14 3v8M14 16v5"/></svg>',
  most:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  exp:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  sel:'<svg viewBox="0 0 24 24"><path d="M6 3l12 9-6 1 3 6-2 1-3-6-4 4z" fill="currentColor"/></svg>',
  girar:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v5h-5"/></svg>',
  esp:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v18"/><path d="M8 7l-5 5 5 5zM16 7l5 5-5 5z" fill="currentColor" fill-opacity=".15"/></svg>',
  mao:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10V4.5a1.5 1.5 0 0 1 3 0V11M14 10.5V6a1.5 1.5 0 0 1 3 0v8c0 4-2.5 7-6 7-2.5 0-4-1.2-5.5-3.5L3.8 14a1.5 1.5 0 0 1 2.4-1.8L8 14"/></svg>',
  mover:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M2 12h20M12 2l-3 3M12 2l3 3M12 22l-3-3M12 22l3-3M2 12l3-3M2 12l3 3M22 12l-3-3M22 12l-3 3"/></svg>',
  fit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>',
  topo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="4" width="16" height="16"/><rect x="8" y="8" width="5" height="4" fill="currentColor" fill-opacity=".25"/></svg>',
  frente:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 20h18"/><rect x="6" y="9" width="5" height="11"/><rect x="13" y="13" width="5" height="7"/></svg>',
  lixo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>',
  olho:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  olhoX:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M3 3l18 18"/></svg>',
  cad:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="11" width="14" height="10" rx="1"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/></svg>',
  cadF:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="11" width="14" height="10" rx="1" fill="currentColor" fill-opacity=".2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  edit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/></svg>',
};
function montarUIAmb3D(el) {
  el.innerHTML = `<header class="a3-topo">
      <button class="a3-ic" id="a3Sair" aria-label="Voltar ao projeto"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M15 18l-6-6 6-6"/></svg></button>
      <button class="a3-nome" id="a3Nome" title="Renomear ambiente"><span id="a3NomeTx"></span>${IC3.edit}</button>
      <span class="a3-salvo"><svg viewBox="0 0 24 24"><path d="M7 18a5 5 0 0 1-.6-10A6 6 0 0 1 18 8.5 4.5 4.5 0 0 1 17.5 18z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="17" cy="17" r="4.5" fill="#2E9B5B"/><path d="M15 17l1.5 1.5 2.7-2.8" stroke="#fff" stroke-width="1.6" fill="none"/></svg>Salvo automaticamente</span>
      <span class="a3-sep"></span>
      <button class="a3-ic" id="a3Undo" aria-label="Desfazer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg></button>
      <button class="a3-ic" id="a3Redo" aria-label="Refazer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/></svg></button>
      <span class="a3-esp"></span>
      <button class="a3-lk" id="a3Ajuda"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9.5"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17v.2" stroke-linecap="round"/></svg><span>Ajuda</span></button>
      <button class="a3-lk" id="a3Pecas"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M9 6h11M9 12h11M9 18h11M4 6h.5M4 12h.5M4 18h.5"/></svg><span>Lista de Peças</span></button>
      <button class="a3-lk a3-add" id="a3Add"><span style="font-size:20px;line-height:1">+</span><span>Adicionar</span></button>
      <button class="btn a3-orc" id="a3Orc">✓ <span>Gerar Orçamento</span></button>
    </header>
    <div class="a3-palco" id="a3Palco">
      <nav class="a3-barra" aria-label="Ferramentas do ambiente">
        <button data-pn="mod" aria-pressed="true">${IC3.mod}<span>Módulos</span></button>
        <button data-pn="amb" aria-pressed="false">${IC3.amb}<span>Ambiente</span></button>
        <button data-pn="dec" aria-pressed="false">${IC3.dec}<span>Decorar</span></button>
        <button data-pn="most" aria-pressed="false">${IC3.most}<span>Mostrar</span></button>
        <button id="a3Exp">${IC3.exp}<span>Exportar</span></button>
      </nav>
      <section class="a3-pn" id="a3PnMod"><div class="a3-pn-cab"><b>Módulos</b><button class="a3-x" data-fecha="mod" aria-label="Fechar">×</button></div><div id="a3ModCorpo"></div></section>
      <section class="a3-pn a3-pn-amb" id="a3PnAmb" hidden><div class="a3-pn-cab"><b>Ambiente</b><button class="a3-x" data-fecha="amb" aria-label="Fechar">×</button></div><div id="a3AmbCorpo"></div></section>
      <section class="a3-pn" id="a3PnDec" hidden><div class="a3-pn-cab"><b>Decorações</b><button class="a3-x" data-fecha="dec" aria-label="Fechar">×</button></div><div id="a3DecCorpo"></div></section>
      <section class="a3-pn a3-pn-most" id="a3PnMost" hidden><div class="a3-pn-cab"><b>Mostrar</b><button class="a3-x" data-fecha="most" aria-label="Fechar">×</button></div><div id="a3MostCorpo"></div></section>
      <div class="a3-rot" id="a3Rot"></div>
      <div class="a3-ajuda" id="a3AjudaTx" hidden><b>Como usar</b><p>Clique num módulo para selecionar e arraste para mover: ele encosta nas paredes e nos vizinhos sozinho. Arraste o fundo para girar a vista, a roda do mouse (ou dois dedos) aproxima, e com o botão direito (ou a mãozinha) você arrasta a vista.</p><p>Atalhos: <b>R</b> gira 90°, <b>Delete</b> remove, <b>X</b> raio X, <b>A</b> arestas, <b>Esc</b> tira a seleção, <b>Ctrl+Z</b> desfaz.</p><button class="btn sec" id="a3AjudaOk">Entendi</button></div>
      <div class="a3-ferr" role="toolbar" aria-label="Ferramentas">
        <button data-fr="sel" title="Selecionar e mover" aria-pressed="true">${IC3.sel}</button>
        <button data-fr="mao" title="Arrastar a vista" aria-pressed="false">${IC3.mao}</button>
        <span class="a3-fsep"></span>
        <button data-ac="girar" title="Girar 90° (R)">${IC3.girar}</button>
        <button data-ac="espelhar" title="Espelhar para o outro lado da parede">${IC3.esp}</button>
        <button data-ac="lixo" title="Remover módulo (Delete)">${IC3.lixo}</button>
        <span class="a3-fsep"></span>
        <button data-ac="fit" title="Enquadrar tudo">${IC3.fit}</button>
        <button data-ac="topo" title="Vista de cima">${IC3.topo}</button>
        <button data-ac="frente" title="Vista de frente">${IC3.frente}</button>
      </div>
    </div>`;
  const on = (id, f) => el.querySelector(id).addEventListener('click', f);
  on('#a3Sair', () => { A3.voltarModulo = null; botaoVoltarModulo(); fecharAmb3D(); });
  on('#a3Nome', () => { const a = ambAtual(), n = prompt('Nome do ambiente', a.nome); if (n && n.trim()) { a.nome = n.trim(); salvar(); montarAmb3D(); } });
  on('#a3Undo', () => desfazer3D(-1)); on('#a3Redo', () => desfazer3D(1));
  on('#a3Ajuda', () => { const x = $('#a3AjudaTx'); x.hidden = !x.hidden; });
  on('#a3AjudaOk', () => { $('#a3AjudaTx').hidden = true; });
  on('#a3Pecas', () => { fecharAmb3D(); irAba('pecas'); });
  on('#a3Orc', () => { fecharAmb3D(); irAba('orcamento'); });
  on('#a3Add', () => abrirTipos());
  on('#a3Exp', () => {
    const r = A3.R; if (!r) return;
    const keep = A3.sel; A3.sel = null; atualizarSel3D(); r.renderer.render(r.scene, r.cam);
    const u = r.renderer.domElement.toDataURL('image/jpeg', 0.92); A3.sel = keep; atualizarSel3D(); render3DA();
    baixar(`${ascii(projAtual().nome)} ${ascii(ambAtual().nome)} ambiente 3D.jpg`, dataURLparaBytes(u));
  });
  el.querySelectorAll('[data-pn]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.pn; A3.paineis[k] = !A3.paineis[k]; if (A3.paineis[k] && ['mod', 'amb', 'dec'].includes(k)) ['mod', 'amb', 'dec'].forEach(o => { if (o !== k) A3.paineis[o] = false; }); painelUI3D(); }));
  el.querySelectorAll('[data-fecha]').forEach(b => b.addEventListener('click', () => { A3.paineis[b.dataset.fecha] = false; painelUI3D(); }));
  el.querySelectorAll('[data-fr]').forEach(b => b.addEventListener('click', () => { A3.ferr = b.dataset.fr; el.querySelectorAll('[data-fr]').forEach(x => x.setAttribute('aria-pressed', x === b)); }));
  el.querySelectorAll('[data-ac]').forEach(b => b.addEventListener('click', () => acao3D(b.dataset.ac)));
  document.addEventListener('keydown', e => {
    if (!amb3dAberto() || $('#edt') && !$('#edt').hidden || $('#catt') && !$('#catt').hidden || /INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName || '')) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); desfazer3D(e.shiftKey ? 1 : -1); return; }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); desfazer3D(1); return; }
    const k = e.key.toLowerCase();
    if (k === 'r') acao3D('girar');
    else if (e.key === 'Delete' || e.key === 'Backspace') acao3D('lixo');
    else if (k === 'x') { A3.raioX = !A3.raioX; montarAmb3D(); }
    else if (k === 'a') { A3.arestas = !A3.arestas; montarAmb3D(); }
    else if (e.key === 'Escape') { A3.sel = null; atualizarSel3D(); listaMod3D(); render3DA(); }
  });
}
function painelUI3D() {
  const el = $('#a3');
  ['mod', 'amb', 'most', 'dec'].forEach(k => { el.querySelector(`#a3Pn${k[0].toUpperCase() + k.slice(1)}`).hidden = !A3.paineis[k]; el.querySelector(`[data-pn="${k}"]`).setAttribute('aria-pressed', !!A3.paineis[k]); });
}
function snap3D() { const a = ambAtual(); return JSON.stringify({m:a.modulos, s:a.sala, d:a.decor || []}); }
function guardar3D() { A3.hist.push(snap3D()); if (A3.hist.length > 60) A3.hist.shift(); A3.fut = []; }
function desfazer3D(dir) {
  const de = dir < 0 ? A3.hist : A3.fut, para = dir < 0 ? A3.fut : A3.hist;
  if (!de.length) { toast(dir < 0 ? 'Nada para desfazer' : 'Nada para refazer'); return; }
  para.push(snap3D()); const st = JSON.parse(de.pop()), a = ambAtual();
  a.modulos = st.m; a.sala = st.s; a.decor = st.d || []; salvar(); montarAmb3D();
}
function initAmb3D() {
  const palco = $('#a3Palco');
  const renderer = new THREE.WebGLRenderer({antialias:true, preserveDrawingBuffer:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.domElement.className = 'a3-canvas'; palco.prepend(renderer.domElement);
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#E4E8F6');
  const cam = new THREE.PerspectiveCamera(40, 1.6, 0.05, 200);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8070, 0.75));
  const d1 = new THREE.DirectionalLight(0xffffff, 0.65); d1.position.set(3, 6, 5); scene.add(d1);
  const d2 = new THREE.DirectionalLight(0xffffff, 0.25); d2.position.set(-4, 3, 2); scene.add(d2);
  const orb = {theta:-0.75, phi:0.95, r:8, tgt:new THREE.Vector3(0, 0.6, 1.7)};
  A3.R = {renderer, scene, cam, orb, raiz:null, pend:false, ray:new THREE.Raycaster()};
  const el = renderer.domElement, pts = new Map();
  let modo = null, arr = null, pinch0 = 0, r0 = 0, moveu = false, inicio = null;
  const ndc = e => { const b = el.getBoundingClientRect(); return new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); };
  const noPiso = (e, y = 0) => { A3.R.ray.setFromCamera(ndc(e), cam); const pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), -y / 1000), out = new THREE.Vector3(); return A3.R.ray.ray.intersectPlane(pl, out) ? out.multiplyScalar(1000) : null; };
  const pegar = e => {
    A3.R.ray.setFromCamera(ndc(e), cam);
    const alvos = []; A3.grupos.forEach(g => g.traverse(n => { if (n.isMesh) alvos.push(n); }));
    const hit = A3.R.ray.intersectObjects(alvos, false)[0]; if (!hit) return null;
    let n = hit.object; while (n && !n.userData.mid) n = n.parent; return n ? n.userData.mid : null;
  };
  el.addEventListener('contextmenu', e => e.preventDefault());
  el.addEventListener('pointerdown', e => {
    el.setPointerCapture(e.pointerId); pts.set(e.pointerId, {x:e.clientX, y:e.clientY}); moveu = false; inicio = {x:e.clientX, y:e.clientY};
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y) || 1; r0 = orb.r; modo = 'pinch'; arr = null; return; }
    if (e.button === 2 || A3.ferr === 'mao' || e.shiftKey) { modo = 'pan'; return; }
    const mid = pegar(e);
    if (mid) {
      const m = item3D(mid);
      if (A3.sel !== mid) { A3.sel = mid; atualizarSel3D(); listaMod3D(); listaDecor3D(); render3DA(); }
      if (m && !m.trava) { const g = A3.grupos.get(mid), p = noPiso(e, 0); if (p) { arr = {m, g, dx:p.x - m.cx, dz:p.z - m.cz, guardado:false}; modo = 'arr'; return; } }
      modo = 'orb'; return;
    }
    modo = 'orb';
  });
  el.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return;
    const prev = pts.get(e.pointerId), cur = {x:e.clientX, y:e.clientY}; pts.set(e.pointerId, cur);
    if (Math.hypot(cur.x - inicio.x, cur.y - inicio.y) > 3) moveu = true;
    if (modo === 'pinch' && pts.size === 2) { const [a, b] = [...pts.values()]; orb.r = clamp(r0 * pinch0 / (Math.hypot(a.x - b.x, a.y - b.y) || 1), 1, 40); render3DA(); return; }
    if (modo === 'orb') { orb.theta -= (cur.x - prev.x) * 0.008; orb.phi = clamp(orb.phi - (cur.y - prev.y) * 0.006, 0.08, 1.52); render3DA(); return; }
    if (modo === 'pan') {
      const k = orb.r * 0.0016, dx = cur.x - prev.x, dy = cur.y - prev.y;
      const dir = new THREE.Vector3(); cam.getWorldDirection(dir); const dirH = new THREE.Vector3(dir.x, 0, dir.z).normalize(), dirD = new THREE.Vector3().crossVectors(dirH, new THREE.Vector3(0, 1, 0));
      orb.tgt.addScaledVector(dirD, -dx * k); orb.tgt.addScaledVector(dirH, dy * k); render3DA(); return;
    }
    if (modo === 'arr' && arr && moveu) {
      if (!arr.guardado) { guardar3D(); arr.guardado = true; }
      const p = noPiso(e, 0); if (!p) return;
      const pos = encaixar3D(arr.m, p.x - arr.dx, p.z - arr.dz);
      arr.m.cx = pos.x; arr.m.cz = pos.z; arr.g.position.x = pos.x; arr.g.position.z = pos.z;
      atualizarSel3D(); render3DA();
    }
  });
  const solta = e => {
    if (!pts.has(e.pointerId)) return; pts.delete(e.pointerId);
    if (modo === 'arr' && arr && arr.guardado) { salvar(); avisoConflitos3D(); }
    if (modo === 'orb' && !moveu && pts.size === 0 && !pegar(e) && A3.sel) { A3.sel = null; atualizarSel3D(); listaMod3D(); render3DA(); }
    if (pts.size === 0) { modo = null; arr = null; }
  };
  el.addEventListener('pointerup', solta); el.addEventListener('pointercancel', solta);
  el.addEventListener('dblclick', e => { const mid = pegar(e); if (!mid) return; if (ehDecor(item3D(mid))) { ['mod', 'amb'].forEach(o => A3.paineis[o] = false); A3.paineis.dec = true; painelUI3D(); listaDecor3D(); } else abrirEditor(mid); });
  el.addEventListener('wheel', e => { e.preventDefault(); orb.r = clamp(orb.r * Math.exp(e.deltaY * 0.0012), 1, 40); render3DA(); }, {passive:false});
  new ResizeObserver(() => redim3DA()).observe(palco);
}
function redim3DA() { const r = A3.R; if (!r) return; const p = $('#a3Palco'), w = p.clientWidth, h = p.clientHeight; if (!w || !h) return; r.renderer.setSize(w, h, false); r.cam.aspect = w / h; r.cam.updateProjectionMatrix(); render3DA(); }
function render3DA() {
  const r = A3.R; if (!r || r.pend) return; r.pend = true;
  requestAnimationFrame(() => {
    r.pend = false; const {cam, orb} = r;
    cam.position.set(orb.tgt.x + orb.r * Math.sin(orb.phi) * Math.sin(orb.theta), orb.tgt.y + orb.r * Math.cos(orb.phi), orb.tgt.z + orb.r * Math.sin(orb.phi) * Math.cos(orb.theta));
    cam.lookAt(orb.tgt);
    // paredes do lado da câmera somem para enxergar dentro
    (r.paredes || []).forEach(w => { const c = cam.position.clone().multiplyScalar(1000).sub(w.userData.c); w.visible = c.dot(w.userData.n) > 0; });
    (r.billboards || []).forEach(b => { if (!b.parent) return; const wp = new THREE.Vector3(); b.getWorldPosition(wp); b.rotation.y = Math.atan2(cam.position.x - wp.x, cam.position.z - wp.z) - b.parent.rotation.y; });
    r.renderer.render(r.scene, cam);
    rotulos3D();
  });
}
function footprint3D(m, g) {
  const rot = ((m.rot || 0) % 360 + 360) % 360, gira = rot === 90 || rot === 270;
  const w = ehDecor(m) ? m.w : g ? g.userData.w : m.L, d = ehDecor(m) ? m.d : g ? g.userData.d : m.P;
  return {w:gira ? d : w, d:gira ? w : d};
}
function encaixar3D(m, x, z) {
  const S = salaDe(ambAtual()), g = A3.grupos.get(m.id), f = footprint3D(m, g), ima = 60;
  let x0 = x - f.w / 2, z0 = z - f.d / 2;
  const minX = -S.L / 2, maxX = S.L / 2, maxZ = S.P;
  if (Math.abs(x0 - minX) < ima) x0 = minX; if (Math.abs(x0 + f.w - maxX) < ima) x0 = maxX - f.w;
  if (Math.abs(z0) < ima) z0 = 0; if (Math.abs(z0 + f.d - maxZ) < ima) z0 = maxZ - f.d;
  const mesmoNivel = o => !ehDecor(m) && (o.pos === 'parede') === (m.pos === 'parede');
  ambAtual().modulos.forEach(o => {
    if (o.id === m.id || o.cx == null || !mesmoNivel(o)) return;
    const go = A3.grupos.get(o.id); if (!go) return;
    const fo = footprint3D(o, go), ox0 = o.cx - fo.w / 2, oz0 = o.cz - fo.d / 2;
    const zSob = z0 < oz0 + fo.d && z0 + f.d > oz0, xSob = x0 < ox0 + fo.w && x0 + f.w > ox0;
    if (zSob) { if (Math.abs(x0 - (ox0 + fo.w)) < ima) x0 = ox0 + fo.w; if (Math.abs(x0 + f.w - ox0) < ima) x0 = ox0 - f.w; }
    if (xSob) { if (Math.abs(z0 - (oz0 + fo.d)) < ima) z0 = oz0 + fo.d; if (Math.abs(z0 + f.d - oz0) < ima) z0 = oz0 - f.d; }
    if (Math.abs(z0 - oz0) < ima && zSob === false && Math.abs(x0 - (ox0 + fo.w)) < ima * 2) z0 = oz0;
  });
  if (S.grade) { const pa = 50; if (x0 !== minX && x0 + f.w !== maxX) x0 = Math.round(x0 / pa) * pa; if (z0 !== 0 && z0 + f.d !== maxZ) z0 = Math.round(z0 / pa) * pa; }
  x0 = clamp(x0, minX, Math.max(minX, maxX - f.w)); z0 = clamp(z0, 0, Math.max(0, maxZ - f.d));
  return {x:Math.round(x0 + f.w / 2), z:Math.round(z0 + f.d / 2)};
}
function posicionarNovos3D(a) {
  const S = salaDe(a), semPos = a.modulos.filter(m => m.cx == null), comPos = a.modulos.filter(m => m.cx != null);
  if (!semPos.length) return;
  const larg = m => (A3.grupos.get(m.id)?.userData.w) || m.L, prof = m => (A3.grupos.get(m.id)?.userData.d) || m.P;
  ['chao', 'parede'].forEach(nivel => {
    const doNivel = m => (m.pos === 'parede') === (nivel === 'parede');
    const novos = semPos.filter(doNivel); if (!novos.length) return;
    const existentes = comPos.filter(doNivel);
    let x = existentes.length ? Math.max(...existentes.map(o => o.cx + footprint3D(o, A3.grupos.get(o.id)).w / 2)) : -novos.reduce((s, m) => s + larg(m), 0) / 2;
    if (!existentes.length && comPos.length === 0) {
      const tot = novos.reduce((s, m) => s + larg(m), 0), outros = semPos.filter(m => !doNivel(m)).reduce((s, m) => s + larg(m), 0);
      x = -Math.max(tot, outros) / 2;
      if (tot > S.L) S.L = Math.ceil((tot + 800) / 100) * 100;
    }
    novos.forEach(m => { const w = larg(m); m.cx = Math.round(x + w / 2); m.cz = Math.round(prof(m) / 2); m.rot = m.rot || 0; x += w; if (m.cx + w / 2 > S.L / 2) S.L = Math.ceil((2 * (m.cx + w / 2) + 400) / 100) * 100; });
  });
  salvar();
}
const XRAY = new Map();
function montarAmb3D(enquadrar) {
  const r = A3.R; if (!r) return;
  const a = ambAtual(), S = salaDe(a), cfg = db.cfg;
  $('#a3NomeTx').textContent = a.nome;
  if (r.raiz) { r.scene.remove(r.raiz); limparGrupo(r.raiz); }
  const raiz = new THREE.Group(); raiz.scale.setScalar(0.001); A3.grupos = new Map(); r.paredes = []; r.billboards = [];
  const mp = mostrarPortas; mostrarPortas = A3.portas;
  a.modulos.forEach(m => {
    if (m.oculto3d) return;
    let mg = null; try { mg = moduloMesh(m, cfg); } catch (e) { console.error(e); }
    if (!mg) return;
    mg.updateMatrixWorld(true);
    const bx = new THREE.Box3().setFromObject(mg), c = bx.getCenter(new THREE.Vector3()), sz = bx.getSize(new THREE.Vector3());
    const outer = new THREE.Group(); outer.userData = {mid:m.id, w:Math.round(sz.x), d:Math.round(sz.z), h:Math.round(sz.y)};
    mg.position.set(-c.x, 0, -c.z); outer.add(mg);
    A3.grupos.set(m.id, outer); raiz.add(outer);
  });
  mostrarPortas = mp;
  posicionarNovos3D(a);
  a.modulos.forEach(m => { const g = A3.grupos.get(m.id); if (!g) return; g.position.set(m.cx, m.pos === 'parede' ? (m.elev || 0) : 0, m.cz); g.rotation.y = -((m.rot || 0) * Math.PI / 180); });
  (a.decor || []).forEach(d => {
    if (d.oculto3d) return;
    const def = defDecor(d.dk); if (!def) return;
    const g = new THREE.Group(); g.userData = {mid:d.id, w:d.w, d:d.d, h:d.h};
    try { def.f(g, d.w, d.h, d.d, d); } catch (e) { console.error(e); }
    g.position.set(d.cx, d.y || 0, d.cz); g.rotation.y = -((d.rot || 0) * Math.PI / 180);
    A3.grupos.set(d.id, g); raiz.add(g);
  });
  if (A3.raioX || !A3.arestas) raiz.traverse(n => {
    if (n.isLineSegments && !A3.arestas) n.visible = false;
    if (n.isMesh && A3.raioX && n.material) { let x = XRAY.get(n.material); if (!x) { x = n.material.clone(); x.transparent = true; x.opacity = 0.28; x.depthWrite = false; XRAY.set(n.material, x); } n.material = x; }
  });
  // sala
  const tex = texturaPiso(S.piso); tex.repeat.set(S.L / 1000, S.P / 1000);
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(S.L, S.P), new THREE.MeshStandardMaterial({map:tex, roughness:0.85}));
  piso.rotation.x = -Math.PI / 2; piso.position.set(0, -1, S.P / 2); raiz.add(piso);
  const matP = new THREE.MeshStandardMaterial({color:new THREE.Color(S.parede || '#EDEDEA'), roughness:1, side:THREE.DoubleSide});
  const esp = S.espParede || 120;
  if (S.paredes) [['fundo', 0, S.H / 2, -esp / 2, S.L + 2 * esp, S.H, esp, new THREE.Vector3(0, 0, 1)], ['frente', 0, S.H / 2, S.P + esp / 2, S.L + 2 * esp, S.H, esp, new THREE.Vector3(0, 0, -1)],
   ['esq', -S.L / 2 - esp / 2, S.H / 2, S.P / 2, esp, S.H, S.P, new THREE.Vector3(1, 0, 0)], ['dir', S.L / 2 + esp / 2, S.H / 2, S.P / 2, esp, S.H, S.P, new THREE.Vector3(-1, 0, 0)]].forEach(([k, x, y, z, w, h, d, n]) => {
    if (S.muros && S.muros[k] === false) return;
    const pw = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), matP); pw.position.set(x, y, z); pw.userData = {n, c:new THREE.Vector3(x, y, z)}; raiz.add(pw); r.paredes.push(pw);
  });
  // teto: só aparece olhando de baixo (de dentro da sala)
  const teto = new THREE.Mesh(new THREE.PlaneGeometry(S.L, S.P), new THREE.MeshStandardMaterial({color:new THREE.Color(S.teto || '#F2F2F0'), roughness:1}));
  teto.rotation.x = Math.PI / 2; teto.position.set(0, S.H, S.P / 2); raiz.add(teto);
  if (S.grade) { const lado = Math.max(S.L, S.P), div = Math.round(lado / 500), gr = new THREE.GridHelper(lado, div, 0x3B4FE0, 0xffffff); gr.material.transparent = true; gr.material.opacity = 0.75; gr.position.set(0, 2, S.P / 2); raiz.add(gr); }
  const lnSel = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({color:0x3B4FE0})); lnSel.visible = false; raiz.add(lnSel); r.lnSel = lnSel;
  r.dist = new THREE.Group(); raiz.add(r.dist);
  r.scene.background = new THREE.Color(S.fundo || '#E4E8F6');
  r.scene.add(raiz); r.raiz = raiz;
  if (enquadrar) enquadrar3D('fit');
  if (A3.sel && !A3.grupos.has(A3.sel)) A3.sel = null;
  atualizarSel3D(); listaMod3D(); ambUI3D(); mostrarUI3D(); listaDecor3D(); painelUI3D(); redim3DA(); render3DA(); avisoConflitos3D();
}
function atualizarSel3D() {
  const r = A3.R; if (!r || !r.lnSel) return;
  const g = A3.sel && A3.grupos.get(A3.sel), m = g && item3D(A3.sel);
  r.dist.children.slice().forEach(c => { r.dist.remove(c); c.geometry?.dispose(); });
  r.rotDist = [];
  if (!g || !m) { r.lnSel.visible = false; return; }
  const f = footprint3D(m, g), y0 = y0Item(m);
  r.lnSel.visible = true; r.lnSel.scale.set(f.w + 16, g.userData.h + 16, f.d + 16); r.lnSel.position.set(m.cx, y0 + g.userData.h / 2, m.cz);
  if (!A3.dist) return;
  const S = salaDe(ambAtual()), x0 = m.cx - f.w / 2, x1 = m.cx + f.w / 2, z0 = m.cz - f.d / 2, z1 = m.cz + f.d / 2, yy = y0 + 4;
  const mat = new THREE.LineBasicMaterial({color:0xD0453B});
  const linha = (a, b, v) => { if (v < 1) return; const geo = new THREE.BufferGeometry().setFromPoints([a, b]); r.dist.add(new THREE.Line(geo, mat)); r.rotDist.push({p:a.clone().add(b).multiplyScalar(0.5), v}); };
  linha(new THREE.Vector3(-S.L / 2, yy, m.cz), new THREE.Vector3(x0, yy, m.cz), x0 + S.L / 2);
  linha(new THREE.Vector3(x1, yy, m.cz), new THREE.Vector3(S.L / 2, yy, m.cz), S.L / 2 - x1);
  linha(new THREE.Vector3(m.cx, yy, z1), new THREE.Vector3(m.cx, yy, S.P), S.P - z1);
  linha(new THREE.Vector3(m.cx, yy, 0), new THREE.Vector3(m.cx, yy, z0), z0);
  if (m.pos === 'parede' && y0 > 0) linha(new THREE.Vector3(x1 + 20, 0, z0 + 20), new THREE.Vector3(x1 + 20, y0, z0 + 20), y0);
}
function rotulos3D() {
  const r = A3.R, box = $('#a3Rot'); if (!r || !box) return;
  const cv = r.renderer.domElement.getBoundingClientRect(), pal = $('#a3Palco').getBoundingClientRect();
  box.innerHTML = (r.rotDist || []).map(d => { const v = d.p.clone().multiplyScalar(0.001).project(r.cam); if (v.z > 1) return ''; const x = (v.x + 1) / 2 * cv.width + cv.left - pal.left, y = (1 - v.y) / 2 * cv.height + cv.top - pal.top; return `<span style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px">${fmtN(Math.round(d.v))}</span>`; }).join('');
}
function enquadrar3D(tipo) {
  const r = A3.R, S = salaDe(ambAtual()), o = r.orb;
  o.tgt.set(0, Math.min(S.H, 2400) / 3000, S.P / 2000);
  const raio = Math.hypot(S.L, S.P, S.H) / 2000, fov = r.cam.fov * Math.PI / 180;
  o.r = clamp(raio / Math.sin(fov / 2) * 0.95, 1.5, 40);
  if (tipo === 'topo') { o.theta = 0; o.phi = 0.08; o.r *= 1.05; }
  else if (tipo === 'frente') { o.theta = 0; o.phi = 1.42; o.tgt.y = Math.min(S.H, 2400) / 2000; o.r *= 0.9; }
  else { o.theta = -0.62; o.phi = 0.92; }
  render3DA();
}
function acao3D(ac) {
  if (['fit', 'topo', 'frente'].includes(ac)) { enquadrar3D(ac); return; }
  const a = ambAtual(), m = item3D(A3.sel);
  if (!m) { toast('Selecione um módulo ou decoração primeiro (clique nele).'); return; }
  if (m.trava && ac !== 'lixo') { toast('Módulo travado. Destrave na lista para mexer.'); return; }
  if (ac === 'girar') { guardar3D(); m.rot = ((m.rot || 0) + 90) % 360; const p = encaixar3D(m, m.cx, m.cz); m.cx = p.x; m.cz = p.z; salvar(); montarAmb3D(); }
  else if (ac === 'espelhar') { guardar3D(); const S = salaDe(a); m.cx = -m.cx; const p = encaixar3D(m, m.cx, m.cz); m.cx = p.x; m.cz = p.z; salvar(); montarAmb3D(); }
  else if (ac === 'lixo') { guardar3D(); a.modulos = a.modulos.filter(x => x.id !== m.id); a.decor = (a.decor || []).filter(x => x.id !== m.id); A3.sel = null; salvar(); montarAmb3D(); toast(`${m.nome} removido`, () => desfazer3D(-1)); }
}

/* ---------- decorações do ambiente 3D ---------- */
const DM = {};
function matD(cor, o = {}) { const k = cor + JSON.stringify(o); return DM[k] ||= new THREE.MeshStandardMaterial({color:new THREE.Color(cor), roughness:o.r ?? 0.6, metalness:o.m ?? 0, transparent:!!o.op, opacity:o.op ?? 1, side:o.ds ? THREE.DoubleSide : THREE.FrontSide}); }
function bxD(g, w, h, d, x, y, z, cor, o) { if (w <= 0 || h <= 0 || d <= 0) return; const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), matD(cor, o)); me.position.set(x, y + h / 2, z); g.add(me); return me; }
function cilD(g, r1, r2, h, x, y, z, cor, o, seg = 24) { const me = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), matD(cor, o)); me.position.set(x, y + h / 2, z); g.add(me); return me; }
function esfD(g, r, x, y, z, cor, o, sx = 1, sy = 1, sz = 1) { const me = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), matD(cor, o)); me.position.set(x, y, z); me.scale.set(sx, sy, sz); g.add(me); return me; }
const INOX = ['#C9CDD0', {m:0.6, r:0.3}], PRETO = ['#1d2124', {r:0.25}], BRANCO = ['#F4F4F2', {r:0.5}], VIDRO = ['#BFE3EC', {op:0.35, r:0.05}], MAD = ['#9C6B43', {r:0.7}];
function texD(tipo) {
  const k = 'tx_' + tipo; if (DM[k]) return DM[k];
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  if (tipo === 'tijolo') { g.fillStyle = '#C9C2B8'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 32) for (let x = (y / 32) % 2 ? -32 : 0; x < 256; x += 64) { const v = (Math.random() - 0.5) * 30; g.fillStyle = `rgb(${172 + v},${88 + v * 0.6},${62 + v * 0.5})`; g.fillRect(x + 3, y + 3, 58, 26); } }
  else if (tipo === 'ripado') { for (let x = 0; x < 256; x += 32) { const v = (Math.random() - 0.5) * 20; g.fillStyle = `rgb(${150 + v},${108 + v},${72 + v})`; g.fillRect(x, 0, 26, 256); g.fillStyle = '#2b1d12'; g.fillRect(x + 26, 0, 6, 256); } }
  else if (tipo === 'cimento') { g.fillStyle = '#A9A6A0'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(70,68,64,${Math.random() * 0.12})`; g.fillRect(Math.random() * 256, Math.random() * 256, 3 + Math.random() * 8, 3 + Math.random() * 8); } }
  else if (tipo === 'listrado') { for (let x = 0; x < 256; x += 32) { g.fillStyle = '#E9E3D6'; g.fillRect(x, 0, 18, 256); g.fillStyle = '#C8D3CF'; g.fillRect(x + 18, 0, 14, 256); } }
  else if (tipo === 'granito') { g.fillStyle = '#2f3133'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 2500; i++) { const v = Math.random(); g.fillStyle = v > 0.85 ? 'rgba(220,215,205,.7)' : v > 0.6 ? 'rgba(120,110,100,.6)' : 'rgba(10,10,10,.5)'; g.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 3, 1 + Math.random() * 3); } }
  else if (tipo === 'marmore') { g.fillStyle = '#F1EFEA'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(140,140,150,.45)'; for (let i = 0; i < 9; i++) { g.lineWidth = 0.5 + Math.random() * 1.5; g.beginPath(); let x = Math.random() * 256, y = 0; g.moveTo(x, y); while (y < 256) { x += (Math.random() - 0.5) * 30; y += 12; g.lineTo(x, y); } g.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding;
  return DM[k] = t;
}
function planoTex(g, w, h, tipo, rep) { const t = texD(tipo).clone(); t.needsUpdate = true; t.repeat.set(w / rep, h / rep); const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, 6), new THREE.MeshStandardMaterial({map:t, roughness:0.9})); me.position.set(0, h / 2, 0); g.add(me); }
function cadeiraD(g, w, h, d, cor = '#7A5A3E') {
  const as = h * 0.53, pe = 30;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => bxD(g, pe, as, pe, a * (w / 2 - pe), 0, b * (d / 2 - pe), cor));
  bxD(g, w, 40, d, 0, as, 0, cor); bxD(g, w, h - as - 40, 30, 0, as + 40, -d / 2 + 20, cor);
}
const DECOR_CATS = [
  ['eletro', 'Eletrodomésticos', 'M7 2h10v4H7zM5 7h14v2H5zM8 10h8v9H8zM6 20h12v2H6z'],
  ['granito', 'Granitos/ Pedras', 'M3 11h18v3H3z'],
  ['cubas', 'Cubas/ Pias', 'M13 3a3 3 0 0 1 3 3v2h-2V6a1 1 0 0 0-2 0v4h-2V6a3 3 0 0 1 3-3zM3 11h18v2l-2 6H5l-2-6z'],
  ['cadeiras', 'Cadeiras', 'M7 3h10a1 1 0 0 1 1 1v8H6V4a1 1 0 0 1 1-1zM5 13h14v2h-1v6h-2v-6H8v6H6v-6H5z'],
  ['mesas', 'Mesas', 'M6 2v7a2 2 0 0 0 1 1.7V22h2V10.7A2 2 0 0 0 10 9V2H9v6H8V2H7v6H6zm10 0c-1.7 0-3 2-3 5v6h2v9h2V2z'],
  ['estofados', 'Estofados/ Mobília', 'M4 9a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v1a2 2 0 0 0-2 2v1H6v-1a2 2 0 0 0-2-2zM2 12a2 2 0 0 1 3 0v3h14v-3a2 2 0 0 1 3 0v6h-2v2h-2v-2H6v2H4v-2H2z'],
  ['luz', 'Iluminação', 'M12 2a7 7 0 0 1 4 12.7V17H8v-2.3A7 7 0 0 1 12 2zM9 18h6v2H9zm1 3h4v1h-4z'],
  ['banheiro', 'Banheiro', 'M4 21V7a5 5 0 0 1 10 0h-2a3 3 0 0 0-6 0v14zM12 9h8l-2 4h-4z'],
  ['decor', 'Decorações', 'M4 6h13v2h2a3 3 0 0 1 0 6h-2.3A6 6 0 0 1 11 18H10a6 6 0 0 1-6-6zm13 4v2h2a1 1 0 0 0 0-2zM3 19h16v2H3z'],
  ['plantas', 'Plantas e Vasos', 'M20 3c0 9-6 13-11 13H7c0 2 0 4 1 5H5c-.6-2-.7-5 0-8C6 7 12 3 20 3z'],
  ['acess', 'Acessórios/ Aramados', 'M4 5h16v3H4zm0 6h16v3H4zm0 6h12v3H4z'],
  ['vest', 'Vestuário/ Closet', 'M8 3l4 2 4-2 6 4-3 4-2-1v11H7V10l-2 1-3-4z'],
  ['eletronicos', 'Eletrônicos', 'M4 4h16a1 1 0 0 1 1 1v10H3V5a1 1 0 0 1 1-1zm1 2v7h14V6zM1 17h22v2a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1z'],
  ['portas', 'Portas e Janelas', 'M6 2h12v18h2v2H4v-2h2zm9 9a1 1 0 1 0 0 2 1 1 0 0 0 0-2z'],
  ['estrut', 'Estruturas', 'M14 3l7 7-3 3-2-2-9 9-3-3 9-9-2-2z'],
  ['espelhos', 'Espelhos/ Vidro', 'M11 2h2v7.3l6.3-3.6 1 1.7L14 11l6.3 3.6-1 1.7-6.3-3.6V20h-2v-7.3l-6.3 3.6-1-1.7L10 11 3.7 7.4l1-1.7L11 9.3z'],
  ['metalon', 'Metalon', 'M12 2l9 5v10l-9 5-9-5V7zm0 2.3L5.5 8 12 11.7 18.5 8z'],
  ['obra', 'Pontos da Obra', 'M7 2h2v4h6V2h2v4h1a1 1 0 0 1 1 1v4a6 6 0 0 1-5 5.9V22h-4v-5.1A6 6 0 0 1 5 11V7a1 1 0 0 1 1-1h1z'],
  ['papel', 'Papéis de parede/ texturas', 'M5 3h12a3 3 0 0 1 3 3v12h-2V6a1 1 0 0 0-1-1H8a3 3 0 0 1 0 0zM3 6a2 2 0 0 1 4 0v14h12a2 2 0 0 1-2 2H7a4 4 0 0 1-4-4z'],
];
// k: [categoria, nome, w, h, d, altura do chão ('teto' = encosta no teto), parede?, montar]
const DECOR_DEF = {};
[
  ['geladeira', 'eletro', 'Geladeira Inox', 700, 1850, 720, 0, 0, (g, w, h, d) => { bxD(g, w, h, d, 0, 0, 0, ...INOX); bxD(g, w - 8, 3, 4, 0, h * 0.62, d / 2, '#7d8286'); [[h * 0.66, h * 0.92], [h * 0.3, h * 0.58]].forEach(([a, b]) => bxD(g, 20, b - a, 30, w / 2 - 70, a, d / 2 + 15, '#8d9296', {m:0.7})); }],
  ['geladeiraBranca', 'eletro', 'Geladeira Branca', 600, 1700, 680, 0, 0, (g, w, h, d) => { bxD(g, w, h, d, 0, 0, 0, ...BRANCO); bxD(g, w - 8, 3, 4, 0, h * 0.7, d / 2, '#bbb'); bxD(g, 20, 300, 25, w / 2 - 60, h * 0.75, d / 2 + 12, '#999'); }],
  ['fogao', 'eletro', 'Fogão 4 bocas', 760, 850, 620, 0, 0, (g, w, h, d) => { bxD(g, w, h - 20, d, 0, 0, 0, ...INOX); bxD(g, w, 20, d, 0, h - 20, 0, ...PRETO); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => cilD(g, 70, 80, 25, a * w / 4, h, b * d / 4.5, '#3a3a3a', {m:0.5})); bxD(g, w * 0.8, h * 0.4, 4, 0, h * 0.18, d / 2, '#111', {op:0.85}); }],
  ['cooktop', 'eletro', 'Cooktop (sobre a bancada)', 600, 12, 510, 905, 0, (g, w, h, d) => { bxD(g, w, h, d, 0, 0, 0, '#0e1012', {r:0.1}); [[-1, -1, 75], [1, -1, 55], [-1, 1, 55], [1, 1, 75]].forEach(([a, b, r]) => { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 3, 6, 28), matD('#555')); t.rotation.x = Math.PI / 2; t.position.set(a * w / 4, h + 1, b * d / 4.5); g.add(t); }); }],
  ['micro', 'eletro', 'Micro-ondas', 500, 300, 380, 920, 0, (g, w, h, d) => { bxD(g, w, h, d, 0, 0, 0, ...INOX); bxD(g, w * 0.66, h * 0.75, 4, -w * 0.1, h * 0.12, d / 2, '#151719', {r:0.1}); bxD(g, w * 0.18, h * 0.75, 4, w * 0.36, h * 0.12, d / 2, '#2b2f33'); }],
  ['forno', 'eletro', 'Forno Elétrico de Embutir', 595, 595, 550, 850, 0, (g, w, h, d) => { bxD(g, w, h, d, 0, 0, 0, '#2b2f33', {m:0.4}); bxD(g, w * 0.86, h * 0.6, 4, 0, h * 0.12, d / 2, '#0a0b0c', {r:0.05}); bxD(g, w * 0.7, 18, 25, 0, h * 0.8, d / 2 + 12, ...INOX); }],
  ['coifa', 'eletro', 'Coifa de Parede', 900, 900, 500, 1650, 1, (g, w, h, d) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.3, w * 0.62, 180, 4, 1), matD(...INOX)); c.rotation.y = Math.PI / 4; c.scale.set(1, 1, d / w); c.position.set(0, 90, 0); g.add(c); bxD(g, 260, h - 180, 220, 0, 180, -d / 2 + 140, ...INOX); }],
  ['lavaLoucas', 'eletro', 'Lava-louças', 600, 850, 600, 0, 0, (g, w, h, d) => { bxD(g, w, h, d, 0, 0, 0, ...INOX); bxD(g, w, 100, 6, 0, h - 100, d / 2, '#2b2f33'); }],
  ['lavaRoupa', 'eletro', 'Máquina de Lavar', 600, 850, 600, 0, 0, (g, w, h, d) => { bxD(g, w, h, d, 0, 0, 0, ...BRANCO); const c = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.3, w * 0.3, 8, 32), matD('#9fb4c0', {op:0.8})); c.rotation.x = Math.PI / 2; c.position.set(0, h * 0.45, d / 2 + 2); g.add(c); bxD(g, w, 110, 6, 0, h - 110, d / 2, '#dcdcdc'); }],
  ['bancadaGranito', 'granito', 'Bancada de Granito Preto', 2000, 30, 600, 870, 1, (g, w, h, d) => { const t = texD('granito').clone(); t.needsUpdate = true; t.repeat.set(w / 600, d / 600); const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({map:t, roughness:0.2})); me.position.y = h / 2; g.add(me); }],
  ['bancadaMarmore', 'granito', 'Bancada de Mármore Branco', 1800, 30, 600, 870, 1, (g, w, h, d) => { const t = texD('marmore').clone(); t.needsUpdate = true; t.repeat.set(w / 800, d / 800); const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({map:t, roughness:0.25})); me.position.y = h / 2; g.add(me); }],
  ['frontao', 'granito', 'Frontão (rodabanca)', 2000, 100, 20, 900, 1, (g, w, h, d) => { const t = texD('granito').clone(); t.needsUpdate = true; t.repeat.set(w / 600, 1); const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({map:t, roughness:0.2})); me.position.y = h / 2; g.add(me); }],
  ['cubaInox', 'cubas', 'Cuba Inox com Torneira', 560, 300, 420, 885, 0, (g, w, h, d) => { bxD(g, w, 15, d, 0, 0, 0, ...INOX); bxD(g, w - 40, 6, d - 40, 0, 12, 0, '#8e9497', {m:0.7}); cilD(g, 15, 15, 260, 0, 15, -d / 2 + 30, ...INOX); bxD(g, 20, 20, 160, 0, 255, -d / 2 + 100, ...INOX); }],
  ['cubaApoio', 'cubas', 'Cuba de Apoio (banheiro)', 420, 300, 420, 900, 0, (g, w, h, d) => { cilD(g, w / 2, w * 0.38, 140, 0, 0, 0, ...BRANCO, 32); cilD(g, w / 2 - 12, w * 0.36, 4, 0, 138, 0, '#d8d8d8'); cilD(g, 12, 12, 280, 0, 0, -d / 2 - 40, ...INOX); }],
  ['tanque', 'cubas', 'Tanque de Lavar', 600, 850, 520, 0, 0, (g, w, h, d) => { bxD(g, 60, h - 250, 60, 0, 0, -d / 4, ...BRANCO); bxD(g, w, 250, d, 0, h - 250, 0, ...BRANCO); bxD(g, w - 60, 4, d - 60, 0, h - 4, 0, '#cfcfcf'); }],
  ['cadeira', 'cadeiras', 'Cadeira de Madeira', 450, 880, 500, 0, 0, (g, w, h, d) => cadeiraD(g, w, h, d)],
  ['cadeiraBranca', 'cadeiras', 'Cadeira Branca', 450, 820, 500, 0, 0, (g, w, h, d) => cadeiraD(g, w, h, d, '#ECECEA')],
  ['banqueta', 'cadeiras', 'Banqueta Alta', 380, 750, 380, 0, 0, (g, w, h, d) => { cilD(g, w / 2, w / 2, 40, 0, h - 40, 0, '#2d2f31'); cilD(g, 22, 22, h - 40, 0, 0, 0, ...INOX); cilD(g, w * 0.4, w * 0.45, 15, 0, 0, 0, ...INOX); const t = new THREE.Mesh(new THREE.TorusGeometry(w * 0.32, 8, 6, 24), matD(...INOX)); t.rotation.x = Math.PI / 2; t.position.y = h * 0.35; g.add(t); }],
  ['mesaJantar', 'mesas', 'Mesa de Jantar 4 lugares', 1400, 760, 900, 0, 0, (g, w, h, d) => { bxD(g, w, 35, d, 0, h - 35, 0, ...MAD); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => bxD(g, 60, h - 35, 60, a * (w / 2 - 70), 0, b * (d / 2 - 70), ...MAD)); }],
  ['mesaRedonda', 'mesas', 'Mesa Redonda', 1000, 760, 1000, 0, 0, (g, w, h, d) => { cilD(g, w / 2, w / 2, 30, 0, h - 30, 0, '#F2EFEA', {r:0.3}, 40); cilD(g, 50, 50, h - 30, 0, 0, 0, '#2b2b2b'); cilD(g, w * 0.25, w * 0.28, 20, 0, 0, 0, '#2b2b2b'); }],
  ['mesaCentro', 'mesas', 'Mesa de Centro', 1000, 400, 600, 0, 0, (g, w, h, d) => { bxD(g, w, 40, d, 0, h - 40, 0, ...MAD); bxD(g, w - 60, 20, d - 60, 0, 80, 0, ...MAD); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => bxD(g, 40, h - 40, 40, a * (w / 2 - 40), 0, b * (d / 2 - 40), '#2b2b2b')); }],
  ['sofa3', 'estofados', 'Sofá 3 lugares', 2100, 850, 900, 0, 0, (g, w, h, d) => { const c = '#8B9196'; bxD(g, w, 420, d, 0, 0, 0, c); bxD(g, w, h - 420, 220, 0, 420, -d / 2 + 110, c); bxD(g, 180, 200, d, -w / 2 + 90, 420, 0, c); bxD(g, 180, 200, d, w / 2 - 90, 420, 0, c); [-1, 0, 1].forEach(i => bxD(g, (w - 380) / 3 - 10, 120, d - 260, i * (w - 380) / 3, 420, 60, '#9aa0a5')); }],
  ['poltrona', 'estofados', 'Poltrona', 800, 850, 800, 0, 0, (g, w, h, d) => { const c = '#C08B5C'; bxD(g, w, 420, d, 0, 0, 0, c); bxD(g, w, h - 420, 180, 0, 420, -d / 2 + 90, c); bxD(g, 120, 200, d, -w / 2 + 60, 420, 0, c); bxD(g, 120, 200, d, w / 2 - 60, 420, 0, c); }],
  ['camaCasalD', 'estofados', 'Cama de Casal com Colchão', 1600, 1100, 2050, 0, 1, (g, w, h, d) => { bxD(g, w, 300, d - 80, 0, 0, 40, ...MAD); bxD(g, w - 40, 250, d - 140, 0, 300, 50, '#F1F0EC'); bxD(g, w, h, 80, 0, 0, -d / 2 + 40, '#6f4e35'); [-1, 1].forEach(i => bxD(g, w / 2 - 120, 120, 380, i * w / 4, 550, -d / 2 + 300, '#FFFFFF')); bxD(g, w - 20, 40, d * 0.55, 0, 550, d * 0.18, '#7d93a8'); }],
  ['rack', 'estofados', 'Rack Baixo', 1800, 450, 450, 0, 1, (g, w, h, d) => { bxD(g, w, h - 100, d, 0, 100, 0, '#4a3a2e'); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => bxD(g, 30, 100, 30, a * (w / 2 - 50), 0, b * (d / 2 - 50), '#222')); }],
  ['pendente', 'luz', 'Pendente', 320, 700, 320, 'teto', 0, (g, w, h, d) => { cilD(g, 2, 2, h - 220, 0, 220, 0, '#222'); const c = new THREE.Mesh(new THREE.ConeGeometry(w / 2, 220, 24, 1, true), matD('#2d2f31', {ds:1})); c.position.y = 110; g.add(c); esfD(g, 45, 0, 60, 0, '#FFF6D8', {}); }],
  ['luminariaPiso', 'luz', 'Luminária de Piso', 400, 1650, 400, 0, 0, (g, w, h, d) => { cilD(g, w * 0.4, w * 0.45, 25, 0, 0, 0, '#222'); cilD(g, 10, 10, h - 300, 0, 25, 0, '#222'); cilD(g, w * 0.38, w / 2, 280, 0, h - 280, 0, '#F2E9D8', {ds:1}); }],
  ['plafon', 'luz', 'Plafon de Teto', 400, 80, 400, 'teto', 0, (g, w, h, d) => { cilD(g, w / 2, w / 2 - 20, h, 0, 0, 0, '#FFFFFF', {r:0.2}, 32); }],
  ['spotTrilho', 'luz', 'Trilho com Spots', 1500, 120, 60, 'teto', 0, (g, w, h, d) => { bxD(g, w, 30, 40, 0, h - 30, 0, '#1f1f1f'); [-0.35, 0, 0.35].forEach(i => { cilD(g, 35, 40, 90, i * w, 0, 0, '#1f1f1f'); }); }],
  ['vaso', 'banheiro', 'Vaso Sanitário', 380, 780, 650, 0, 1, (g, w, h, d) => { bxD(g, w, h - 380, 180, 0, 380, -d / 2 + 90, ...BRANCO); cilD(g, w / 2, w * 0.35, 400, 0, 0, 60, ...BRANCO, 28); }],
  ['box', 'banheiro', 'Box de Vidro', 900, 1900, 900, 0, 1, (g, w, h, d) => { bxD(g, w, h, 8, 0, 0, d / 2, ...VIDRO); bxD(g, 8, h, d, w / 2, 0, 0, ...VIDRO); bxD(g, w, 30, d, 0, 0, 0, '#d8d8d8'); }],
  ['chuveiro', 'banheiro', 'Chuveiro', 300, 2150, 400, 0, 1, (g, w, h, d) => { cilD(g, 12, 12, 400, 0, h - 400, -d / 2 + 20, ...INOX); bxD(g, 20, 20, 300, 0, h - 20, -d / 2 + 160, ...INOX); cilD(g, 130, 130, 15, 0, h - 40, -d / 2 + 300, ...INOX, 32); }],
  ['quadro', 'decor', 'Quadro', 800, 600, 30, 1400, 1, (g, w, h, d) => { bxD(g, w, h, d, 0, 0, 0, '#2b2b2b'); bxD(g, w - 60, h - 60, 4, 0, 30, d / 2, '#D7B98A'); bxD(g, (w - 60) / 2, (h - 60) / 2, 6, -w * 0.12, 30 + h * 0.12, d / 2 + 2, '#5E8C9A'); }],
  ['tapete', 'decor', 'Tapete', 2000, 10, 1400, 0, 0, (g, w, h, d) => { bxD(g, w, h, d, 0, 0, 0, '#B9A58E', {r:1}); bxD(g, w - 160, 2, d - 160, 0, h, 0, '#CDBBA4', {r:1}); }],
  ['vasoDecor', 'decor', 'Vaso Decorativo', 200, 320, 200, 900, 0, (g, w, h, d) => { const p = []; for (let i = 0; i <= 10; i++) { const t = i / 10; p.push(new THREE.Vector2(w / 2 * (0.55 + 0.45 * Math.sin(t * Math.PI)) * (t > 0.85 ? 0.6 : 1), t * h)); } const me = new THREE.Mesh(new THREE.LatheGeometry(p, 24), matD('#C9A07A', {r:0.4, ds:1})); g.add(me); }],
  ['livros', 'decor', 'Livros', 300, 240, 200, 900, 0, (g, w, h, d) => { ['#7C3B2F', '#2F4C6B', '#C8A24A', '#3E6B4E', '#5A4A6B'].forEach((c, i) => bxD(g, w / 6, h * (0.82 + (i % 3) * 0.08), d, -w / 2 + w / 12 + i * w / 5.5, 0, 0, c)); }],
  ['plantaVaso', 'plantas', 'Planta em Vaso', 500, 1200, 500, 0, 0, (g, w, h, d) => { cilD(g, w * 0.35, w * 0.28, 380, 0, 0, 0, '#D9D4CA'); cilD(g, 8, 8, h * 0.5, 0, 380, 0, '#5a4630'); for (let i = 0; i < 9; i++) { const a = i * 2.4; esfD(g, w * 0.22, Math.cos(a) * w * 0.18, 380 + h * 0.35 + (i % 3) * h * 0.13, Math.sin(a) * w * 0.18, i % 2 ? '#4C7A3C' : '#5E9148', {r:0.8}, 1, 1.25, 1); } }],
  ['vasoAlto', 'plantas', 'Vaso Alto com Galhos', 350, 900, 350, 0, 0, (g, w, h, d) => { cilD(g, w * 0.4, w * 0.3, 500, 0, 0, 0, '#3B3D40'); for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(3, 4, h - 450, 5), matD('#7a5a3e')); c.position.set(Math.cos(i * 1.3) * 30, 500 + (h - 450) / 2, Math.sin(i * 1.3) * 30); c.rotation.z = (i - 2) * 0.12; g.add(c); } }],
  ['suculenta', 'plantas', 'Suculenta', 150, 150, 150, 900, 0, (g, w, h, d) => { cilD(g, w * 0.45, w * 0.38, h * 0.55, 0, 0, 0, '#E9E1D3'); for (let i = 0; i < 7; i++) esfD(g, w * 0.16, Math.cos(i) * w * 0.15, h * 0.62, Math.sin(i) * w * 0.15, '#7FA36A', {}, 1, 0.6, 1); }],
  ['cestoAramado', 'acess', 'Cesto Aramado', 450, 150, 450, 0, 0, (g, w, h, d) => { const m = matD('#bfc4c7', {m:0.7}); for (let i = 0; i <= 8; i++) { [[w, 6, 6, 0, i * d / 8 - d / 2], [6, 6, d, i * w / 8 - w / 2, 0]].forEach(([a, b, c, x, z]) => { const me = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), m); me.position.set(x, 3, z); g.add(me); }); } bxD(g, w, 6, 6, 0, h - 6, d / 2, '#bfc4c7', {m:0.7}); bxD(g, w, 6, 6, 0, h - 6, -d / 2, '#bfc4c7', {m:0.7}); bxD(g, 6, 6, d, w / 2, h - 6, 0, '#bfc4c7', {m:0.7}); bxD(g, 6, 6, d, -w / 2, h - 6, 0, '#bfc4c7', {m:0.7}); }],
  ['lixeira', 'acess', 'Lixeira Inox', 300, 450, 300, 0, 0, (g, w, h, d) => { cilD(g, w / 2, w / 2, h, 0, 0, 0, ...INOX, 28); cilD(g, w / 2 + 5, w / 2 + 5, 20, 0, h, 0, '#2b2f33', {}, 28); }],
  ['portaToalha', 'acess', 'Porta-toalha', 600, 60, 100, 1200, 1, (g, w, h, d) => { bxD(g, w, 15, 15, 0, h - 15, d / 2 - 10, ...INOX); bxD(g, 20, 40, d, -w / 2, h - 40, 0, ...INOX); bxD(g, 20, 40, d, w / 2, h - 40, 0, ...INOX); bxD(g, w - 60, 500, 20, 0, h - 520, d / 2 - 10, '#E9EEF2', {r:1}); }],
  ['arara', 'vest', 'Arara com Roupas', 1000, 1600, 450, 0, 0, (g, w, h, d) => { bxD(g, w, 20, 20, 0, h - 20, 0, '#222'); [-1, 1].forEach(i => { bxD(g, 25, h, 25, i * w / 2, 0, 0, '#222'); bxD(g, 25, 25, d, i * w / 2, 0, 0, '#222'); }); const cores = ['#4E6E8E', '#C24B4B', '#E7E2D6', '#2E2E2E', '#7C9C6A', '#D9A84E']; cores.forEach((c, i) => bxD(g, 40, h * 0.5, d * 0.8, -w / 2 + 120 + i * (w - 240) / 5, h * 0.42, 0, c, {r:1})); }],
  ['camisas', 'vest', 'Camisas no Cabide (para armário)', 800, 1000, 450, 600, 0, (g, w, h, d) => { const cores = ['#F0F0F0', '#7FA0C4', '#2E3A4E', '#C9B79A', '#8E4E4E', '#4E6E5E', '#DADADA']; cores.forEach((c, i) => bxD(g, 50, h, d * 0.85, -w / 2 + 60 + i * (w - 120) / 6, 0, 0, c, {r:1})); }],
  ['sapatos', 'vest', 'Par de Sapatos', 300, 120, 280, 0, 0, (g, w, h, d) => { [-1, 1].forEach(i => { bxD(g, w * 0.4, h * 0.5, d, i * w * 0.24, 0, 0, '#3a2a22'); bxD(g, w * 0.4, h * 0.5, d * 0.45, i * w * 0.24, h * 0.5, -d * 0.25, '#3a2a22'); }); }],
  ['tv55', 'eletronicos', 'TV 55"', 1230, 710, 60, 1100, 1, (g, w, h, d) => { bxD(g, w, h, 30, 0, 0, 0, '#111'); bxD(g, w - 20, h - 20, 2, 0, 10, 16, '#1d2733', {r:0.05}); bxD(g, 300, 200, 30, 0, h * 0.3, -30, '#222'); }],
  ['tv43', 'eletronicos', 'TV 43"', 970, 570, 60, 1100, 1, (g, w, h, d) => { bxD(g, w, h, 30, 0, 0, 0, '#111'); bxD(g, w - 20, h - 20, 2, 0, 10, 16, '#1d2733', {r:0.05}); }],
  ['notebook', 'eletronicos', 'Notebook', 340, 230, 240, 750, 0, (g, w, h, d) => { bxD(g, w, 15, d, 0, 0, 0, '#9aa0a5', {m:0.5}); const t = bxD(g, w, d, 8, 0, 15, -d / 2, '#2b2f33'); t.rotation.x = -0.25; }],
  ['caixaSom', 'eletronicos', 'Caixa de Som', 200, 320, 220, 0, 0, (g, w, h, d) => { bxD(g, w, h, d, 0, 0, 0, '#1f1f1f'); [0.7, 0.32].forEach((y, i) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(i ? 65 : 35, i ? 65 : 35, 6, 24), matD('#3a3a3a')); c.rotation.x = Math.PI / 2; c.position.set(0, h * y, d / 2 + 2); g.add(c); }); }],
  ['porta', 'portas', 'Porta de Madeira', 820, 2120, 60, 0, 1, (g, w, h, d) => { bxD(g, w, h, 30, 0, 0, d / 2 - 15, '#F2F2F0'); bxD(g, w - 100, h - 50, 35, 0, 0, d / 2 - 10, '#A0754E'); esfD(g, 22, w / 2 - 110, h * 0.48, d / 2 + 15, '#bfc4c7', {m:0.8}); }],
  ['janela', 'portas', 'Janela de Correr', 1200, 1200, 60, 1000, 1, (g, w, h, d) => { bxD(g, w, h, 40, 0, 0, d / 2 - 20, '#F0F0F0'); bxD(g, w / 2 - 40, h - 80, 6, -w / 4 + 10, 40, d / 2, ...VIDRO); bxD(g, w / 2 - 40, h - 80, 6, w / 4 - 10, 40, d / 2 - 10, ...VIDRO); bxD(g, w, 40, 120, 0, 0, d / 2 + 30, '#E6E3DD'); }],
  ['portaVidro', 'portas', 'Porta de Vidro', 900, 2100, 40, 0, 1, (g, w, h, d) => { bxD(g, w, h, 30, 0, 0, 0, ...VIDRO); bxD(g, 25, 400, 25, w / 2 - 80, h * 0.4, 30, ...INOX); }],
  ['pilar', 'estrut', 'Pilar', 300, 2900, 300, 0, 0, (g, w, h, d) => bxD(g, w, h, d, 0, 0, 0, '#E9E8E4', {r:1})],
  ['viga', 'estrut', 'Viga', 2000, 300, 200, 'teto', 1, (g, w, h, d) => bxD(g, w, h, d, 0, 0, 0, '#E9E8E4', {r:1})],
  ['degrau', 'estrut', 'Degrau', 1000, 180, 300, 0, 0, (g, w, h, d) => bxD(g, w, h, d, 0, 0, 0, '#BDB7AE', {r:1})],
  ['espelhoRedondo', 'espelhos', 'Espelho Redondo', 700, 700, 20, 1200, 1, (g, w, h, d) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(w / 2, w / 2, d, 48), matD('#C7A45A', {m:0.7, r:0.3})); c.rotation.x = Math.PI / 2; c.position.set(0, h / 2, 0); g.add(c); const v = new THREE.Mesh(new THREE.CylinderGeometry(w / 2 - 20, w / 2 - 20, 4, 48), matD('#DDE8EE', {m:0.9, r:0.05})); v.rotation.x = Math.PI / 2; v.position.set(0, h / 2, d / 2); g.add(v); }],
  ['espelhoRet', 'espelhos', 'Espelho Retangular', 600, 900, 20, 1100, 1, (g, w, h, d) => { bxD(g, w, h, d, 0, 0, 0, '#2b2b2b'); bxD(g, w - 30, h - 30, 4, 0, 15, d / 2, '#DDE8EE', {m:0.9, r:0.05}); }],
  ['vidroFixo', 'espelhos', 'Painel de Vidro', 1000, 1000, 10, 900, 0, (g, w, h, d) => bxD(g, w, h, d, 0, 0, 0, ...VIDRO)],
  ['estanteMetalon', 'metalon', 'Estante de Metalon', 1000, 1800, 350, 0, 1, (g, w, h, d) => { [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => bxD(g, 30, h, 30, a * (w / 2 - 15), 0, b * (d / 2 - 15), '#1f1f1f')); [0.08, 0.38, 0.68, 0.97].forEach(y => bxD(g, w, 25, d, 0, h * y - 25, 0, ...MAD)); }],
  ['mesaMetalon', 'metalon', 'Mesa com Base de Metalon', 1400, 760, 700, 0, 0, (g, w, h, d) => { bxD(g, w, 30, d, 0, h - 30, 0, ...MAD); [-1, 1].forEach(i => { bxD(g, 40, h - 30, 40, i * (w / 2 - 60), 0, d / 2 - 60, '#1f1f1f'); bxD(g, 40, h - 30, 40, i * (w / 2 - 60), 0, -d / 2 + 60, '#1f1f1f'); bxD(g, 40, 40, d - 80, i * (w / 2 - 60), h - 70, 0, '#1f1f1f'); }); }],
  ['nichoMetalon', 'metalon', 'Prateleira de Metalon (parede)', 900, 300, 250, 1300, 1, (g, w, h, d) => { bxD(g, w, 25, d, 0, 0, 0, ...MAD); [-1, 1].forEach(i => bxD(g, 20, h, d, i * (w / 2 - 10), 0, 0, '#1f1f1f')); bxD(g, w, 20, 20, 0, h - 20, d / 2 - 10, '#1f1f1f'); }],
  ['tomada', 'obra', 'Tomada / Interruptor', 80, 120, 15, 300, 1, (g, w, h, d) => { bxD(g, w, h, d, 0, 0, 0, '#FAFAFA'); cilD(g, 18, 18, 4, -14, h * 0.45, d / 2, '#888').rotation.x = Math.PI / 2; cilD(g, 18, 18, 4, 14, h * 0.45, d / 2, '#888').rotation.x = Math.PI / 2; }],
  ['pontoAgua', 'obra', 'Ponto de Água (registro)', 80, 80, 40, 450, 1, (g, w, h, d) => { cilD(g, w / 2, w / 2, 20, 0, h / 2 - 10, 0, '#C9CDD0', {m:0.6}).rotation.x = Math.PI / 2; bxD(g, 15, 15, d, 0, h / 2 - 7, 0, '#3B6FB0'); }],
  ['esgoto', 'obra', 'Esgoto / Ralo na parede', 100, 100, 50, 450, 1, (g, w, h, d) => { const c = cilD(g, w / 2, w / 2, d, 0, h / 2 - d / 2, 0, '#E9E6E0'); c.rotation.x = Math.PI / 2; }],
  ['gas', 'obra', 'Ponto de Gás', 80, 80, 40, 400, 1, (g, w, h, d) => { bxD(g, w, h, 10, 0, 0, 0, '#F2C230'); cilD(g, 10, 10, d, 0, h / 2 - d / 2, 0, '#D9A400').rotation.x = Math.PI / 2; }],
  ['quadroLuz', 'obra', 'Quadro de Luz', 350, 450, 90, 1500, 1, (g, w, h, d) => { bxD(g, w, h, d, 0, 0, 0, '#ECEAE5'); bxD(g, w - 60, h - 60, 4, 0, 30, d / 2, '#D9D6CF'); }],
  ['papelTijolo', 'papel', 'Tijolinho', 2400, 2600, 6, 0, 1, (g, w, h) => planoTex(g, w, h, 'tijolo', 800)],
  ['papelRipado', 'papel', 'Ripado de Madeira', 2400, 2600, 6, 0, 1, (g, w, h) => planoTex(g, w, h, 'ripado', 400)],
  ['papelCimento', 'papel', 'Cimento Queimado', 2400, 2600, 6, 0, 1, (g, w, h) => planoTex(g, w, h, 'cimento', 1500)],
  ['papelListrado', 'papel', 'Listrado', 2400, 2600, 6, 0, 1, (g, w, h) => planoTex(g, w, h, 'listrado', 600)],
  ['papelMarmore', 'papel', 'Mármore', 2400, 2600, 6, 0, 1, (g, w, h) => planoTex(g, w, h, 'marmore', 1200)],
].forEach(([k, cat, nome, w, h, d, y, parede, f]) => { DECOR_DEF[k] = {k, cat, nome, w, h, d, y, parede:!!parede, f}; });
function thumbDecor(k) {
  const ch = 'dec_' + k; if (THUMBS_CAT.has(ch)) return THUMBS_CAT.get(ch);
  if (typeof THREE === 'undefined') return null;
  if (!RTC) { try { thumbModulo({tipo:'aereo', extra:{}, base:true}); } catch (e) {} }
  if (!RTC) return null;
  const def = DECOR_DEF[k], g0 = new THREE.Group(), g = new THREE.Group(); g0.add(g);
  try { def.f(g, def.w, def.h, def.d, {}); } catch (e) { console.error(e); }
  g0.scale.setScalar(0.001); RTC.sc.add(g0); g0.updateMatrixWorld(true);
  const bx = new THREE.Box3().setFromObject(g0), ctr = bx.getCenter(new THREE.Vector3()), sz = bx.getSize(new THREE.Vector3());
  const raio = Math.max(sz.length() / 2, 0.05), cam = RTC.cam, dir = new THREE.Vector3(-0.62, 0.5, 1).normalize(), dist = raio / Math.sin(cam.fov * Math.PI / 360) * 0.92;
  cam.position.copy(ctr).addScaledVector(dir, dist); cam.lookAt(ctr); cam.near = dist / 50; cam.far = dist * 4; cam.updateProjectionMatrix();
  RTC.r.render(RTC.sc, cam); const u = RTC.r.domElement.toDataURL('image/jpeg', 0.86);
  RTC.sc.remove(g0); g0.traverse(n => { if (n.geometry) n.geometry.dispose(); });
  THUMBS_CAT.set(ch, u); return u;
}
function listaDecor3D() {
  const a = ambAtual(), c = $('#a3DecCorpo'); if (!c) return;
  a.decor = a.decor || [];
  const sel = a.decor.find(d => d.id === A3.sel);
  c.innerHTML = `<button class="a3-addmod" id="a3AddDec">+ Adicionar Decoração</button>
    ${a.decor.length ? `<div class="a3-lista">${a.decor.map(d => `<div class="a3-li ${A3.sel === d.id ? 'sel' : ''} ${d.oculto3d ? 'oc' : ''}">
      <button class="a3-mini" data-dvis="${d.id}" title="${d.oculto3d ? 'Mostrar' : 'Ocultar'}">${d.oculto3d ? IC3.olhoX : IC3.olho}</button>
      <button class="a3-mnome" data-desc="${d.id}">${esc(d.nome)}</button>
      <button class="a3-mini" data-dtrava="${d.id}" aria-pressed="${!!d.trava}" title="${d.trava ? 'Destravar' : 'Travar posição'}">${d.trava ? IC3.cadF : IC3.cad}</button>
      <button class="a3-mini" data-ddup="${d.id}" title="Duplicar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="8" y="8" width="12" height="12" rx="1"/><path d="M16 8V4H4v12h4"/></svg></button>
      <button class="a3-mini" data-ddel="${d.id}" title="Remover">${IC3.lixo}</button></div>`).join('')}</div>`
    : `<div class="a3-vazio">${IC3.dec}<span>Adicione sua primeira Decoração</span></div>`}
    ${sel ? `<div class="a3-dedit"><b>${esc(sel.nome)}</b><div class="a3-dims">${[['w', 'Largura'], ['h', 'Altura'], ['d', 'Profund.']].map(([k, r]) => `<label><span>${r}</span><span class="a3-in"><input data-dm="${k}" inputmode="numeric" value="${sel[k]}"><small>mm</small></span></label>`).join('')}</div>
      <label class="a3-y"><span>Altura do chão</span><span class="a3-in"><input data-dm="y" inputmode="numeric" value="${sel.y || 0}"><small>mm</small></span></label></div>` : ''}`;
  c.querySelector('#a3AddDec').addEventListener('click', () => abrirCatDecor());
  const achar = id => a.decor.find(d => d.id === id);
  c.querySelectorAll('[data-desc]').forEach(b => b.addEventListener('click', () => { A3.sel = b.dataset.desc; atualizarSel3D(); listaDecor3D(); listaMod3D(); render3DA(); }));
  c.querySelectorAll('[data-dvis]').forEach(b => b.addEventListener('click', () => { const d = achar(b.dataset.dvis); guardar3D(); if (d.oculto3d) delete d.oculto3d; else d.oculto3d = true; salvar(); montarAmb3D(); }));
  c.querySelectorAll('[data-dtrava]').forEach(b => b.addEventListener('click', () => { const d = achar(b.dataset.dtrava); d.trava = !d.trava; salvar(); listaDecor3D(); }));
  c.querySelectorAll('[data-ddup]').forEach(b => b.addEventListener('click', () => { const d = achar(b.dataset.ddup); guardar3D(); const n = {...d, id:uid(), cx:d.cx + 150, trava:false}; const p = encaixar3D(n, n.cx, n.cz); n.cx = p.x; n.cz = p.z; a.decor.push(n); A3.sel = n.id; salvar(); montarAmb3D(); }));
  c.querySelectorAll('[data-ddel]').forEach(b => b.addEventListener('click', () => { A3.sel = b.dataset.ddel; acao3D('lixo'); }));
  c.querySelectorAll('[data-dm]').forEach(i => { i.addEventListener('change', () => { const v = parseInt(i.value.replace(/\D/g, ''), 10); if (isNaN(v)) { listaDecor3D(); return; } guardar3D(); sel[i.dataset.dm] = i.dataset.dm === 'y' ? clamp(v, 0, 6000) : clamp(v, 5, 12000); if (i.dataset.dm !== 'y') { const p = encaixar3D(sel, sel.cx, sel.cz); sel.cx = p.x; sel.cz = p.z; } salvar(); montarAmb3D(); }); i.addEventListener('keydown', e => { if (e.key === 'Enter') i.blur(); }); });
}
function adicionarDecor(k, silencioso) {
  const a = ambAtual(), S = salaDe(a), def = defDecor(k); a.decor = a.decor || [];
  guardar3D();
  const d = {id:uid(), dk:k, nome:def.nome, w:def.w, h:k === 'pilar' ? S.H : def.h, d:def.d, rot:0, cx:0, cz:def.parede ? def.d / 2 : S.P / 2, y:0};
  d.y = def.y === 'teto' ? Math.max(0, S.H - d.h) : def.y || 0;
  if (def.cat === 'papel' || def.modo === 'textura') { d.h = def.modo === 'textura' ? def.h : S.H; d.w = def.modo === 'textura' ? def.w : Math.min(S.L, 2400); }
  if (def.modo === 'piso') d.cz = S.P / 2;
  // procura um lugar livre perto do centro (ou ao longo da parede) para não empilhar
  const ocupa = (x, z) => [...a.modulos, ...a.decor].some(o => { if (o.cx == null) return false; const g = A3.grupos.get(o.id), f = footprint3D(o, g), y0 = y0Item(o), y1 = y0 + (ehDecor(o) ? o.h : (g ? g.userData.h : o.A)); if (d.y >= y1 || d.y + d.h <= y0) return false; return Math.abs(x - o.cx) < (f.w + d.w) / 2 && Math.abs(z - o.cz) < (f.d + d.d) / 2; });
  const cands = [];
  if (def.parede) for (let i = 0; i < 30; i++) cands.push([((i % 2 ? 1 : -1) * Math.ceil(i / 2)) * (d.w + 50), d.cz]);
  else for (let r = 0; r < 8; r++) for (let k = 0; k < Math.max(1, r * 8); k++) { const ang = k / Math.max(1, r * 8) * Math.PI * 2; cands.push([Math.cos(ang) * r * 450, S.P / 2 + Math.sin(ang) * r * 450]); }
  const APOIO = ['bancadaGranito', 'bancadaMarmore', 'cooktop', 'micro', 'cubaInox', 'cubaApoio', 'vasoDecor', 'livros', 'notebook', 'suculenta'];
  const topoEmbaixo = (x, z) => { let t = -1; [...a.modulos, ...a.decor].forEach(o => { if (o.cx == null || o.id === d.id) return; const g = A3.grupos.get(o.id), f = footprint3D(o, g), y0 = y0Item(o), h = ehDecor(o) ? o.h : (g ? g.userData.h : o.A); if (y0 > 1200) return; if (Math.abs(x - o.cx) < f.w / 2 && Math.abs(z - o.cz) < f.d / 2) t = Math.max(t, y0 + h); }); return t; };
  let livre = null;
  if (APOIO.includes(k)) {
    const zs = k.startsWith('bancada') ? [d.d / 2] : [280, d.d / 2 + 40, S.P / 2];
    for (const z of zs) { for (let i = 0; i < 40 && !livre; i++) { const x = ((i % 2 ? 1 : -1) * Math.ceil(i / 2)) * 150, pp = encaixar3D(d, x, z), t = topoEmbaixo(pp.x, pp.z); if (t > 0 && !(k !== 'bancadaGranito' && k !== 'bancadaMarmore' && ocupa(pp.x, pp.z) && false)) { livre = [pp.x, pp.z]; d.y = t; } } if (livre) break; }
  }
  livre = livre || cands.find(([x, z]) => { const p = encaixar3D(d, x, z); return !ocupa(p.x, p.z); }) || [d.cx, d.cz];
  const p = encaixar3D(d, livre[0], livre[1]); d.cx = p.x; d.cz = p.z;
  a.decor.push(d); A3.sel = d.id; salvar();
  ['mod', 'amb'].forEach(o => A3.paineis[o] = false); A3.paineis.dec = true;
  if (silencioso) return; montarAmb3D(); toast(`${def.nome} adicionado. Arraste para posicionar.`);
}

/* ---------- decorações da própria pessoa: imagem (recorte, quadro, revestimento) e objeto 3D (.glb) ---------- */
const IDB = {p:null,
  abrir() { return this.p ||= new Promise((ok, err) => { try { const rq = indexedDB.open('corte-exato-arquivos', 1); rq.onupgradeneeded = () => rq.result.createObjectStore('arq'); rq.onsuccess = () => ok(rq.result); rq.onerror = () => err(rq.error); } catch (e) { err(e); } }); },
  async op(modo, f) { const db0 = await this.abrir(); return new Promise((ok, err) => { const tx = db0.transaction('arq', modo), st = tx.objectStore('arq'), rq = f(st); tx.oncomplete = () => ok(rq && rq.result); tx.onerror = () => err(tx.error); }); },
  get(k) { return this.op('readonly', st => st.get(k)).catch(() => null); },
  set(k, v) { return this.op('readwrite', st => st.put(v, k)).catch(() => null); },
  del(k) { return this.op('readwrite', st => st.delete(k)).catch(() => null); },
};
const ARQ = new Map(), ARQ_PEND = new Set(), TEX_U = new Map(), GLB_U = new Map();
function minhaDecor(id) { return (db.minhasDecor || []).find(x => x.id === id); }
function defDecor(k) {
  if (!String(k).startsWith('u:')) return DECOR_DEF[k];
  const md = minhaDecor(k.slice(2)); if (!md) return null;
  return {k, cat:'meus', nome:md.nome, w:md.w, h:md.h, d:md.d, y:md.y || 0, parede:md.modo === 'quadro' || md.modo === 'textura', modo:md.modo, f:(g, w, h, d, it) => montarMinha(g, md, w, h, d, it)};
}
async function obterArquivo(id) {
  if (ARQ.has(id)) return ARQ.get(id);
  let v = await IDB.get(id);
  if (!v && CL.db && CL.uid) { try { const sn = await CL.db.doc(`data/users/${CL.uid}/arquivos/${id}`).get(); if (sn.exists) { const d = sn.data(); v = d.dados; if (v) IDB.set(id, v); } } catch (e) {} }
  if (v) ARQ.set(id, v);
  return v || null;
}
function pedirArquivo(id) {
  if (ARQ_PEND.has(id)) return; ARQ_PEND.add(id);
  obterArquivo(id).then(async v => {
    ARQ_PEND.delete(id); if (!v) return;
    const md = minhaDecor(id);
    if (md && md.tipo === 'glb') await prepararGLB(id, v);
    if (amb3dAberto()) montarAmb3D();
  });
}
function texDeImagem(id, url) {
  if (TEX_U.has(id)) return TEX_U.get(id);
  const t = new THREE.TextureLoader().load(url, () => render3DA()); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4;
  TEX_U.set(id, t); return t;
}
function montarMinha(g, md, w, h, d, it) {
  const v = ARQ.get(md.id);
  if (!v || (md.tipo === 'glb' && !GLB_U.has(md.id))) {
    // ainda carregando: caixa provisória
    const me = new THREE.Mesh(new THREE.BoxGeometry(w, Math.max(h, 5), Math.max(d, 5)), new THREE.MeshBasicMaterial({color:0x3B4FE0, wireframe:true})); me.position.y = Math.max(h, 5) / 2; g.add(me);
    pedirArquivo(md.id); return;
  }
  if (md.tipo === 'glb') {
    const base = GLB_U.get(md.id), c = base.obj.clone(true);
    const k = h / base.h; c.scale.set(k * (w / (base.w * k || 1)) || k, k, k * (d / (base.d * k || 1)) || k);
    c.position.set(-base.cx * c.scale.x, -base.y0 * c.scale.y, -base.cz * c.scale.z);
    g.add(c); return;
  }
  const tex = texDeImagem(md.id, v);
  if (md.modo === 'recorte') {
    const mat = new THREE.MeshStandardMaterial({map:tex, transparent:true, alphaTest:0.35, side:THREE.DoubleSide, roughness:0.9});
    const me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); me.position.y = h / 2;
    const pivo = new THREE.Group(); pivo.add(me); g.add(pivo);
    if (md.virar !== false) A3.R.billboards.push(pivo);
    const sombra = new THREE.Mesh(new THREE.CircleGeometry(w * 0.35, 24), new THREE.MeshBasicMaterial({color:0x000000, transparent:true, opacity:0.12})); sombra.rotation.x = -Math.PI / 2; sombra.position.y = 2; g.add(sombra);
  } else if (md.modo === 'quadro') {
    if (md.moldura !== false) { const mo = new THREE.Mesh(new THREE.BoxGeometry(w, h, Math.max(d, 15)), matD('#2b2b2b')); mo.position.set(0, h / 2, 0); g.add(mo); }
    const m2 = md.moldura !== false ? 30 : 0;
    const me = new THREE.Mesh(new THREE.PlaneGeometry(w - 2 * m2, h - 2 * m2), new THREE.MeshStandardMaterial({map:tex, roughness:0.6, transparent:true, alphaTest:0.1}));
    me.position.set(0, h / 2, Math.max(d, 15) / 2 + 1); g.add(me);
  } else {
    const t2 = tex.clone(); t2.needsUpdate = true; t2.wrapS = t2.wrapT = THREE.RepeatWrapping; const pa = md.passo || 600;
    t2.repeat.set(w / pa, (md.modo === 'piso' ? d : h) / (pa * (md.prop || 1)));
    if (md.modo === 'piso') { const me = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({map:t2, roughness:0.8})); me.rotation.x = -Math.PI / 2; me.position.y = 3; g.add(me); }
    else { const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, 6), new THREE.MeshStandardMaterial({map:t2, roughness:0.85})); me.position.y = h / 2; g.add(me); }
  }
}
let carregandoGLTF = null;
function carregarGLTFLoader() {
  if (THREE.GLTFLoader) return Promise.resolve();
  return carregandoGLTF ||= new Promise((ok, err) => { const sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js'; sc.onload = () => ok(); sc.onerror = () => { carregandoGLTF = null; err(new Error('loader')); }; document.head.appendChild(sc); });
}
async function prepararGLB(id, v) {
  if (GLB_U.has(id)) return GLB_U.get(id);
  await carregarGLTFLoader();
  const buf = v instanceof ArrayBuffer ? v : await (await fetch(v)).arrayBuffer();
  const gltf = await new Promise((ok, err) => new THREE.GLTFLoader().parse(buf, '', ok, err));
  const obj = gltf.scene; obj.updateMatrixWorld(true);
  const bx = new THREE.Box3().setFromObject(obj), sz = bx.getSize(new THREE.Vector3()), c = bx.getCenter(new THREE.Vector3());
  obj.traverse(n => { if (n.isMesh && n.material) { (Array.isArray(n.material) ? n.material : [n.material]).forEach(mt => { if (mt.map) mt.map.encoding = THREE.sRGBEncoding; }); } });
  const info = {obj, w:sz.x || 1, h:sz.y || 1, d:sz.z || 1, cx:c.x, cz:c.z, y0:bx.min.y};
  GLB_U.set(id, info); return info;
}
function lerArquivo(f, comoBuffer) { return new Promise((ok, err) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.onerror = err; comoBuffer ? fr.readAsArrayBuffer(f) : fr.readAsDataURL(f); }); }
function carregarImg(url) { return new Promise((ok, err) => { const im = new Image(); im.onload = () => ok(im); im.onerror = err; im.src = url; }); }
function tirarFundo(cv, tol) {
  const g = cv.getContext('2d'), W = cv.width, H = cv.height, img = g.getImageData(0, 0, W, H), px = img.data;
  const amostra = [[0, 0], [W - 1, 0], [0, H - 1], [W - 1, H - 1], [W >> 1, 0], [0, H >> 1], [W - 1, H >> 1], [W >> 1, H - 1]].map(([x, y]) => { const i = (y * W + x) * 4; return [px[i], px[i + 1], px[i + 2]]; });
  const ref = amostra.reduce((a, c) => [a[0] + c[0] / 8, a[1] + c[1] / 8, a[2] + c[2] / 8], [0, 0, 0]);
  const t2 = tol * tol * 3, vis = new Uint8Array(W * H), pilha = [];
  const perto = i => { const dr = px[i] - ref[0], dg = px[i + 1] - ref[1], db = px[i + 2] - ref[2]; return dr * dr + dg * dg + db * db <= t2; };
  for (let x = 0; x < W; x++) { pilha.push(x, (H - 1) * W + x); } for (let y = 0; y < H; y++) { pilha.push(y * W, y * W + W - 1); }
  while (pilha.length) { const p = pilha.pop(); if (vis[p]) continue; vis[p] = 1; const i = p * 4; if (!perto(i)) continue; px[i + 3] = 0; const x = p % W, y = (p / W) | 0; if (x > 0) pilha.push(p - 1); if (x < W - 1) pilha.push(p + 1); if (y > 0) pilha.push(p - W); if (y < H - 1) pilha.push(p + W); }
  // suaviza a borda: pixels opacos vizinhos de transparentes ficam meio transparentes
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const p = y * W + x, i = p * 4; if (px[i + 3] && (!px[i - 1] || !px[i + 7] || !px[i - W * 4 + 3] || !px[i + W * 4 + 3])) px[i + 3] = 150; }
  g.putImageData(img, 0, 0);
}
function exportarImg(cv, alfa) {
  const tipos = alfa ? ['image/webp', 'image/png'] : ['image/webp', 'image/jpeg'];
  for (const tp of tipos) { const u = cv.toDataURL(tp, 0.85); if (u.startsWith('data:' + tp)) return u; }
  return cv.toDataURL('image/png');
}
async function salvarArquivoNuvem(id, md, dados) {
  await IDB.set(id, dados); ARQ.set(id, dados);
  if (CL.db && CL.uid && typeof dados === 'string' && dados.length < 240000) { try { await CL.db.doc(`data/users/${CL.uid}/arquivos/${id}`).set({nome:md.nome, tipo:md.tipo, dados}); md.nuvem = true; } catch (e) {} }
}
function abrirEnviarMinha(tipo) {
  const inp = document.createElement('input'); inp.type = 'file';
  inp.accept = tipo === 'glb' ? '.glb,model/gltf-binary' : 'image/png,image/jpeg,image/webp,image/gif';
  inp.onchange = async () => { const f = inp.files && inp.files[0]; if (!f) return; if (tipo === 'glb') novaMinhaGLB(f); else novaMinhaImagem(f); };
  inp.click();
}
async function novaMinhaImagem(file) {
  let url0; try { url0 = await lerArquivo(file); } catch (e) { toast('Não consegui ler a imagem.'); return; }
  let im; try { im = await carregarImg(url0); } catch (e) { toast('Esse arquivo não parece ser uma imagem.'); return; }
  const E = {nome:file.name.replace(/\.[^.]+$/, '').slice(0, 40) || 'Minha imagem', modo:'recorte', fundo:true, tol:38, larg:600, alt:0, y:0, passo:600, virar:true, moldura:true};
  const asp = im.height / im.width; E.alt = Math.round(E.larg * asp);
  const f = document.createElement('div'); f.className = 'ad-fundo mi-fundo';
  const fechar = () => f.remove();
  const processar = () => {
    const lado = 900, k = Math.min(1, lado / Math.max(im.width, im.height)), cv = document.createElement('canvas');
    cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
    if (E.fundo && (E.modo === 'recorte' || E.modo === 'quadro')) tirarFundo(cv, E.tol);
    return cv;
  };
  const desenhar = () => {
    const cv = processar(), prev = cv.toDataURL('image/png');
    const modos = [['recorte', 'Objeto em pé', 'Planta, vaso, eletro, pessoa… recortado e de pé no chão (ou numa bancada).'], ['quadro', 'Quadro na parede', 'Imagem pendurada na parede, com ou sem moldura.'], ['textura', 'Revestimento de parede', 'A imagem se repete cobrindo a parede: tijolo, pedra, ripado, papel.'], ['piso', 'Revestimento de piso', 'A imagem se repete no chão: tapete, porcelanato, madeira.']];
    f.innerHTML = `<div class="ad-modal mi-modal" role="dialog" aria-modal="true" aria-labelledby="miTit">
      <div class="ad-cab"><h2 id="miTit">Minha decoração (imagem)</h2><button class="ad-x" aria-label="Fechar">×</button></div>
      <div class="mi-corpo">
        <div class="mi-prev"><img src="${prev}" alt="Prévia da imagem"><p class="muted small">${E.fundo && (E.modo === 'recorte' || E.modo === 'quadro') ? 'O xadrez mostra onde o fundo foi tirado.' : 'Prévia da imagem.'}</p></div>
        <div class="mi-lado">
          <label class="f"><span>Nome</span><input class="in" id="miNome" value="${esc(E.nome)}"></label>
          <span class="a3-rotulo">Como usar</span>
          <div class="mi-modos">${modos.map(([k, n, d]) => `<button data-mm="${k}" aria-pressed="${E.modo === k}"><b>${n}</b><span>${d}</span></button>`).join('')}</div>
          ${E.modo === 'recorte' || E.modo === 'quadro' ? `<label class="a3-chk mi-chk"><span>Tirar o fundo liso (branco ou de uma cor só)</span><input type="checkbox" id="miFundo" ${E.fundo ? 'checked' : ''}></label>
            ${E.fundo ? `<label class="f"><span>Força do recorte: ${E.tol}</span><input type="range" id="miTol" min="5" max="120" value="${E.tol}" style="width:100%"></label>` : ''}` : ''}
          ${E.modo === 'recorte' ? `<label class="a3-chk mi-chk"><span>Sempre de frente para a câmera</span><input type="checkbox" id="miVirar" ${E.virar ? 'checked' : ''}></label>` : ''}
          ${E.modo === 'quadro' ? `<label class="a3-chk mi-chk"><span>Com moldura</span><input type="checkbox" id="miMold" ${E.moldura ? 'checked' : ''}></label>` : ''}
          <div class="g2">${E.modo === 'textura' || E.modo === 'piso'
            ? `<label class="f"><span>Tamanho de cada repetição</span><div class="in-mm"><input class="in" id="miPasso" inputmode="numeric" value="${E.passo}"></div></label><label class="f"><span>${E.modo === 'piso' ? 'Área (largura)' : 'Largura da parede coberta'}</span><div class="in-mm"><input class="in" id="miLarg" inputmode="numeric" value="${E.modo === 'piso' ? 2000 : 2400}"></div></label>`
            : `<label class="f"><span>Largura real</span><div class="in-mm"><input class="in" id="miLarg" inputmode="numeric" value="${E.larg}"></div></label><label class="f"><span>Altura real</span><div class="in-mm"><input class="in" id="miAlt" inputmode="numeric" value="${E.alt}"></div></label>`}</div>
          ${E.modo === 'recorte' || E.modo === 'quadro' ? `<label class="f"><span>Altura do chão</span><div class="in-mm"><input class="in" id="miY" inputmode="numeric" value="${E.modo === 'quadro' && !E.y ? 1300 : E.y}"></div></label>` : ''}
          <p class="muted small">Dica: imagens PNG já sem fundo ficam melhores como objeto. Para objetos 3D de verdade, use “Enviar objeto 3D (.glb)”.</p>
        </div>
      </div>
      <div class="ed-pe"><button class="btn sec" id="miCanc">Cancelar</button><button class="btn ed-ok" id="miOk">Salvar e colocar no ambiente</button></div></div>`;
    const v = id => f.querySelector(id);
    v('.ad-x').addEventListener('click', fechar); v('#miCanc').addEventListener('click', fechar);
    v('#miNome').addEventListener('input', e => { E.nome = e.target.value; });
    f.querySelectorAll('[data-mm]').forEach(b => b.addEventListener('click', () => { E.modo = b.dataset.mm; if (E.modo === 'quadro' && !E.y) E.y = 1300; if (E.modo !== 'quadro' && E.y === 1300) E.y = 0; desenhar(); }));
    v('#miFundo')?.addEventListener('change', e => { E.fundo = e.target.checked; desenhar(); });
    v('#miTol')?.addEventListener('change', e => { E.tol = +e.target.value; desenhar(); });
    v('#miVirar')?.addEventListener('change', e => { E.virar = e.target.checked; });
    v('#miMold')?.addEventListener('change', e => { E.moldura = e.target.checked; });
    const num = (id, fn) => v(id)?.addEventListener('change', e => { const n = parseInt(String(e.target.value).replace(/\D/g, ''), 10); if (n > 0) fn(n); desenhar(); });
    num('#miLarg', n => { if (E.modo === 'textura' || E.modo === 'piso') E.area = n; else { E.larg = n; E.alt = Math.round(n * asp); } });
    num('#miAlt', n => { E.alt = n; E.larg = Math.round(n / asp); });
    num('#miY', n => { E.y = n; }); v('#miY')?.addEventListener('change', e => { if (e.target.value.trim() === '0') { E.y = 0; } });
    num('#miPasso', n => { E.passo = n; });
    v('#miOk').addEventListener('click', async () => {
      const cv = processar(); let lado = 900, dados = exportarImg(cv, E.fundo || /png|webp|gif/.test(file.type));
      while (dados.length > 235000 && lado > 300) { lado = Math.round(lado * 0.75); const k = lado / Math.max(cv.width, cv.height), c2 = document.createElement('canvas'); c2.width = Math.round(cv.width * k); c2.height = Math.round(cv.height * k); c2.getContext('2d').drawImage(cv, 0, 0, c2.width, c2.height); dados = exportarImg(c2, E.fundo || /png|webp|gif/.test(file.type)); }
      const S = salaDe(ambAtual()), id = uid();
      const md = {id, nome:(E.nome || 'Minha imagem').trim().slice(0, 40), tipo:'img', modo:E.modo, virar:E.virar, moldura:E.moldura, passo:E.passo, prop:asp};
      if (E.modo === 'textura') Object.assign(md, {w:E.area || Math.min(2400, S.L), h:S.H, d:6, y:0});
      else if (E.modo === 'piso') Object.assign(md, {w:E.area || 2000, h:6, d:Math.round((E.area || 2000) * 0.7), y:0});
      else Object.assign(md, {w:E.larg, h:E.alt, d:E.modo === 'quadro' ? 25 : 60, y:E.modo === 'quadro' ? (E.y || 1300) : E.y});
      db.minhasDecor = db.minhasDecor || []; db.minhasDecor.unshift(md);
      fechar(); await salvarArquivoNuvem(id, md, dados); TEX_U.delete(id); salvar();
      adicionarDecor('u:' + id);
      if (!md.nuvem && CL.db) toast('Imagem salva neste aparelho (grande demais para a conta).');
    });
  };
  f.addEventListener('pointerdown', e => { if (e.target === f) fechar(); });
  document.body.appendChild(f); desenhar();
}
async function novaMinhaGLB(file) {
  if (file.size > 25e6) { toast('Arquivo grande demais (máximo 25 MB).'); return; }
  toast('Abrindo o objeto 3D…');
  let buf, info; const id = uid();
  try { buf = await lerArquivo(file, true); info = await prepararGLB(id, buf); }
  catch (e) { GLB_U.delete(id); toast('Não consegui abrir esse arquivo. Use um .glb (glTF binário).'); return; }
  const parecemMetros = info.h < 20, k0 = parecemMetros ? 1000 : 1;
  const E = {nome:file.name.replace(/\.[^.]+$/, '').slice(0, 40), alt:Math.round(info.h * k0), y:0};
  const f = document.createElement('div'); f.className = 'ad-fundo mi-fundo';
  const fechar = () => { f.remove(); };
  const desenhar = () => {
    const k = E.alt / info.h;
    f.innerHTML = `<div class="ad-modal mi-modal" role="dialog" aria-modal="true" aria-labelledby="mgTit" style="width:min(560px,96vw)">
      <div class="ad-cab"><h2 id="mgTit">Meu objeto 3D</h2><button class="ad-x" aria-label="Fechar">×</button></div>
      <div style="padding:16px 20px">
        <label class="f"><span>Nome</span><input class="in" id="mgNome" value="${esc(E.nome)}"></label>
        <div class="g2"><label class="f"><span>Altura real do objeto</span><div class="in-mm"><input class="in" id="mgAlt" inputmode="numeric" value="${E.alt}"></div></label>
          <label class="f"><span>Altura do chão</span><div class="in-mm"><input class="in" id="mgY" inputmode="numeric" value="${E.y}"></div></label></div>
        <p class="muted small">Vai ficar com ${fmtN(Math.round(info.w * k))} × ${fmtN(E.alt)} × ${fmtN(Math.round(info.d * k))} mm (largura × altura × profundidade). Confira a altura: muitos modelos vêm em metros ou em escala diferente.</p>
        <p class="muted small">${buf.byteLength > 175000 ? 'Este arquivo é grande: fica salvo só neste aparelho.' : 'Fica salvo na sua conta e abre em outros aparelhos.'}</p>
      </div>
      <div class="ed-pe"><button class="btn sec" id="mgCanc">Cancelar</button><button class="btn ed-ok" id="mgOk">Salvar e colocar no ambiente</button></div></div>`;
    const v = s2 => f.querySelector(s2);
    v('.ad-x').addEventListener('click', fechar); v('#mgCanc').addEventListener('click', fechar);
    v('#mgNome').addEventListener('input', e => { E.nome = e.target.value; });
    v('#mgAlt').addEventListener('change', e => { const n = parseInt(e.target.value.replace(/\D/g, ''), 10); if (n > 0) E.alt = n; desenhar(); });
    v('#mgY').addEventListener('change', e => { const n = parseInt(e.target.value.replace(/\D/g, ''), 10); E.y = isNaN(n) ? 0 : n; });
    v('#mgOk').addEventListener('click', async () => {
      const k = E.alt / info.h, md = {id, nome:(E.nome || 'Objeto 3D').trim().slice(0, 40), tipo:'glb', modo:'objeto', w:Math.round(info.w * k), h:E.alt, d:Math.round(info.d * k), y:E.y};
      db.minhasDecor = db.minhasDecor || []; db.minhasDecor.unshift(md);
      fechar(); await IDB.set(id, buf); ARQ.set(id, buf);
      if (CL.db && CL.uid && buf.byteLength <= 175000) { try { const u8 = new Uint8Array(buf); let bin = ''; for (let i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); const b64 = 'data:model/gltf-binary;base64,' + btoa(bin); await CL.db.doc(`data/users/${CL.uid}/arquivos/${id}`).set({nome:md.nome, tipo:'glb', dados:b64}); md.nuvem = true; } catch (e) {} }
      salvar(); adicionarDecor('u:' + id);
    });
  };
  f.addEventListener('pointerdown', e => { if (e.target === f) fechar(); });
  document.body.appendChild(f); desenhar();
}

/* campos numéricos: ao clicar, seleciona o valor para o número novo substituir o antigo (em vez de grudar nele) */
document.addEventListener('focusin', e => { const i = e.target; if (i && i.tagName === 'INPUT' && (i.inputMode === 'numeric' || i.inputMode === 'decimal' || i.type === 'number') && !i.dataset.e) { i.select(); i._selG = true; } });
document.addEventListener('mouseup', e => { const i = e.target; if (i && i._selG) { e.preventDefault(); i._selG = false; } }, true);
/* ---------- ambientes prontos ---------- */
const AMB_PRONTOS = [
  ['cozLinear', 'Cozinha linear 3,4 m', 'Torre de geladeira, balcões com bancada de granito, cuba, cooktop, aéreos e coifa.'],
  ['cozL', 'Cozinha em L', 'Balcões em L com bancada, aéreos nas duas paredes, mesa e cadeiras.'],
  ['closet', 'Closet 2,5 m', 'Armários de giro com gavetas, sapateira aberta, espelho e tapete.'],
  ['quarto', 'Quarto de casal', 'Guarda-roupa de 3 portas, cabeceira ripada, cama de casal, TV e quadro.'],
  ['banheiro', 'Banheiro', 'Gabinete com cuba de apoio, nicho de sobrepor, espelho, vaso, box e chuveiro.'],
  ['office', 'Home office', 'Mesa de escritório, nichos decorativos, estante, cadeira e notebook.'],
];
function montarPronto(a, k) {
  const L = [], D = [];
  const M = (tipo, extra, cx, cz, rot) => { const m = mod(tipo, extra || {}); m.cx = cx; m.cz = cz; m.rot = rot || 0; L.push(m); return m; };
  const De = (dk, cx, cz, extra) => { const def = DECOR_DEF[dk]; D.push({id:uid(), dk, nome:def.nome, w:def.w, h:def.h, d:def.d, rot:0, cx, cz, y:def.y === 'teto' ? 2700 - def.h : def.y || 0, ...(extra || {})}); };
  const fila = (lista, x0, cz, rot) => { let x = x0; return lista.map(([tipo, ex]) => { const w = (ex && ex.L) || TIPOS[tipo].L, m = M(tipo, ex, Math.round(x + w / 2), cz(m0 => m0), rot); x += w; return m; }); };
  if (k === 'cozLinear') {
    a.sala = {L:3600, P:3000, H:2700, piso:'porcelanato', parede:'#F6F1E7'};
    let x = -1700;
    const add = (tipo, ex, z) => { const w = ex.L; const m = M(tipo, ex, Math.round(x + w / 2), z); x += w; return m; };
    const tg = add('torreGeladeira', {L:800, A:2300, P:600}, 300);
    De('geladeira', tg.cx, 380);
    const b1 = add('balcao', {L:600, gav:3, portas:0, prat:0, nome:'Balcão gaveteiro'}, 290);
    const b2 = add('balcao', {L:1200, portas:2, prat:1, nome:'Balcão da pia'}, 290);
    const b3 = add('balcao', {L:800, portas:2, prat:1, nome:'Balcão do cooktop'}, 290);
    let xa = b1.cx - 300;
    [['aereo', {L:600, portas:1, prat:1}], ['aereo', {L:1200, portas:2, prat:1}], ['aereoNicho', {L:800, A:350, elev:1950, nome:'Nicho da coifa'}]].forEach(([t, ex]) => { const m = M(t, ex, Math.round(xa + ex.L / 2), 175); xa += ex.L; });
    De('bancadaGranito', b2.cx, 300, {w:2600, d:600, cx:b2.cx - 0, y:720}); D[D.length - 1].cx = Math.round((b1.cx - 300 + b3.cx + 400) / 2);
    De('cubaInox', b2.cx, 280, {y:750}); De('cooktop', b3.cx, 300, {y:750}); De('coifa', b3.cx, 250, {y:1650});
    De('mesaRedonda', 600, 2000); De('cadeira', 600, 1500); De('plantaVaso', 1500, 2700); De('pendente', 600, 2000, {y:2000});
  } else if (k === 'cozL') {
    a.sala = {L:3600, P:3200, H:2700, piso:'madeira', parede:'#EDEDEA'};
    let x = -1800 + 1000;
    [['balcao', {L:900, portas:2, prat:1, nome:'Balcão da pia'}], ['balcao', {L:600, gav:3, portas:0, prat:0, nome:'Balcão gaveteiro'}], ['balcao', {L:800, portas:2, prat:1}]].forEach(([t, ex]) => { M(t, ex, Math.round(x + ex.L / 2), 290); x += ex.L; });
    M('balcaoCantoL', {L:1000, L2:1000}, -1300, 500, 0);
    let z = 1000;
    [['balcao', {L:800, portas:2, prat:1}], ['balcao', {L:600, portas:1, prat:1}]].forEach(([t, ex]) => { M(t, ex, -1800 + 290, Math.round(z + ex.L / 2), 270); z += ex.L; });
    x = -1800 + 1000; [['aereo', {L:900, portas:2, prat:1}], ['aereo', {L:600, portas:1, prat:1}], ['aereo', {L:800, portas:2, prat:1}]].forEach(([t, ex]) => { M(t, ex, Math.round(x + ex.L / 2), 175); x += ex.L; });
    De('bancadaGranito', 350, 300, {w:2300, d:600, y:720}); De('bancadaGranito', -1300, 500, {w:1000, d:1000, y:720}); De('bancadaGranito', -1500, 1650, {w:600, d:2200, y:720}); De('cubaInox', -350, 280, {y:750}); De('cooktop', -1500, 1500, {y:750, rot:90});
    De('geladeira', 1350, 380); De('mesaJantar', 500, 2300); De('cadeira', 0, 2300); De('cadeira', 1000, 2300); De('pendente', 500, 2300, {y:2000});
  } else if (k === 'closet') {
    a.sala = {L:2800, P:2400, H:2700, piso:'carvalho', parede:'#F2F2F0'};
    let x = -1300;
    [['roupeiro', {L:1000, portas:2, gav:2, prat:2, A:2400}], ['nicho', {L:600, A:2400, P:500, prat:6, nome:'Sapateira aberta'}], ['roupeiro', {L:1000, portas:2, gav:2, prat:2, A:2400}]].forEach(([t, ex]) => { M(t, ex, Math.round(x + ex.L / 2), 300); x += ex.L; });
    De('espelhoRet', 0, 15, {y:900, w:500, h:1400, cz:2390, rot:180}); De('tapete', 0, 1400, {w:1600, d:1000}); De('poltrona', 900, 1700); De('plafon', 0, 1200, {y:2620});
  } else if (k === 'quarto') {
    a.sala = {L:3800, P:3600, H:2700, piso:'madeira', parede:'#E8DCCB'};
    M('roupeiro', {L:1800, portas:3, gav:3, prat:2, A:2400}, -800, 300);
    M('painelRipaLarga', {L:1800, A:1200, pos:'parede', elev:0, nome:'Cabeceira ripada'}, 1000, 10);
    De('camaCasalD', 1000, 1080); De('tv55', -800, 3590, {y:1100, rot:180}); De('rack', -800, 3375, {rot:180}); De('quadro', 1000, 15, {y:1600, w:1000, h:500});
    De('tapete', 1000, 1600, {w:2400, d:1600}); De('luminariaPiso', 1800, 400); De('plantaVaso', -1700, 3200);
  } else if (k === 'banheiro') {
    a.sala = {L:2200, P:2600, H:2600, piso:'cimento', parede:'#DDE3E6'};
    M('balcao', {L:800, A:600, P:450, portas:2, prat:0, pos:'parede', elev:200, nome:'Gabinete do banheiro'}, -500, 225);
    M('nichoSobrepor', {}, 650, 50); M('aereo', {L:600, A:700, P:150, portas:1, prat:2, elev:1300, nome:'Espelheira'}, -500, 75);
    De('bancadaMarmore', -500, 250, {w:820, d:480, y:800}); De('cubaApoio', -500, 230, {y:830}); De('espelhoRedondo', -500, 12, {y:1250, w:600, h:600, cx:-500});
    D.pop(); De('vaso', 0, 325); De('box', 650, 2150, {cz:2150}); De('chuveiro', 650, 2350, {rot:180, cz:2400}); De('portaToalha', 900, 1200, {rot:270}); De('tapete', -200, 1300, {w:700, d:450});
  } else if (k === 'office') {
    a.sala = {L:3000, P:2800, H:2700, piso:'carvalho', parede:'#CFD6CF'};
    M('mesaEscritorio', {L:1400}, -500, 350); M('nichoKit3', {}, -500, 50); M('nicho', {L:800, A:1800, P:350, prat:4, nome:'Estante'}, 800, 175);
    De('cadeira', -500, 1000, {rot:180}); De('notebook', -500, 350, {y:750}); De('luminariaPiso', -1300, 400); De('plantaVaso', 1300, 2400); De('quadro', 800, 15, {y:1900, w:600, h:400});
  }
  a.modulos.push(...L); a.decor = [...(a.decor || []), ...D];
}
function escolherAmbientePronto(p) {
  document.querySelector('.apr-fundo')?.remove();
  const f = document.createElement('div'); f.className = 'ad-fundo apr-fundo';
  f.innerHTML = `<div class="ad-modal apr-modal" role="dialog" aria-modal="true" aria-labelledby="aprTit"><div class="ad-cab"><h2 id="aprTit">Escolha um ambiente pronto</h2><button class="ad-x" aria-label="Fechar">×</button></div>
    <div class="apr-grade">${AMB_PRONTOS.map(([k, n, d]) => `<button class="apr-op" data-apr="${k}"><b>${n}</b><span>${d}</span></button>`).join('')}</div>
    <p class="muted small" style="padding:0 20px 16px">Tudo vem com as medidas e a construção das suas preferências. Depois é só ajustar, trocar ou apagar.</p></div>`;
  const fechar = () => f.remove();
  f.querySelector('.ad-x').addEventListener('click', fechar);
  f.addEventListener('pointerdown', e => { if (e.target === f) fechar(); });
  f.querySelectorAll('[data-apr]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.apr, a = p.ambientes.find(x => x.id === p.ambAtual) || p.ambientes[0];
    a.nome = AMB_PRONTOS.find(x => x[0] === k)[1];
    montarPronto(a, k); fechar(); mudou(); abrirAmb3D();
    toast(`${a.nome} montado com ${plural(a.modulos.length, 'módulo')} e ${plural(a.decor.length, 'decoração', 'decorações')}`);
  }));
  document.body.appendChild(f);
}
/* ---------- comparar com a lista de peças da Marcenaria Diferente ---------- */
function lerListaMD(txt) {
  const linhas = String(txt).split(/\r?\n/).map(l => l.trim()).filter(Boolean), out = [];
  linhas.forEach(l => {
    const nums = (l.match(/\d+(?:[.,]\d+)?/g) || []).map(x => parseFloat(x.replace(',', '.')));
    const grandes = nums.filter(n => n >= 30), pequenos = nums.filter(n => n < 30 && Number.isInteger(n));
    if (grandes.length < 2) return;
    const nome = l.replace(/\d+(?:[.,]\d+)?\s*(mm|un|x|×|pç|pc)?/gi, ' ').replace(/[|;\t]+/g, ' ').replace(/\s+/g, ' ').trim() || 'Peça';
    const q = pequenos.length ? pequenos[0] : 1;
    const [c, lg] = grandes.slice(-2);
    out.push({nome:nome.slice(0, 60), q:q || 1, c:Math.max(c, lg), l:Math.min(c, lg)});
  });
  return out;
}
function compararMD(m) {
  const nossas = []; (gerarModulo(m, db.cfg).pecas || []).forEach(p => nossas.push({nome:p.nome, q:p.q, c:Math.max(p.c, p.l), l:Math.min(p.c, p.l)}));
  document.querySelector('.cmp-fundo')?.remove();
  const f = document.createElement('div'); f.className = 'ad-fundo cmp-fundo'; f._txt = '';
  const fechar = () => f.remove();
  const desenhar = () => {
    const md = lerListaMD(f._txt), usadas = new Set(), tol = 1.01;
    const res = md.map(p => {
      let melhor = -1, dist = 1e9;
      nossas.forEach((n, i) => { if (usadas.has(i)) return; const d = Math.abs(n.c - p.c) + Math.abs(n.l - p.l); if (d < dist) { dist = d; melhor = i; } });
      const n = melhor >= 0 && dist < Math.max(120, (p.c + p.l) * 0.15) ? nossas[melhor] : null; if (n) usadas.add(melhor);
      return {p, n, igual:n && Math.abs(n.c - p.c) < tol && Math.abs(n.l - p.l) < tol && n.q === p.q};
    });
    const sobra = nossas.filter((_, i) => !usadas.has(i));
    const dif = v => v === 0 ? '' : `<b class="${v > 0 ? 'cmp-mais' : 'cmp-menos'}">${v > 0 ? '+' : ''}${fmtN(Math.round(v * 10) / 10, 1)}</b>`;
    f.innerHTML = `<div class="ad-modal cmp-modal" role="dialog" aria-modal="true" aria-labelledby="cmpTit"><div class="ad-cab"><h2 id="cmpTit">Comparar com a Marcenaria Diferente</h2><button class="ad-x" aria-label="Fechar">×</button></div>
      <div class="cmp-corpo">
        <label class="f"><span>Cole aqui a lista de peças do mesmo móvel na MD (copie da tela ou do Excel: nome, quantidade, comprimento, largura)</span><textarea class="in" id="cmpTxt" rows="6" placeholder="Lateral  2  700  328&#10;Base  1  470  328&#10;Prateleira  1  466  323">${esc(f._txt)}</textarea></label>
        ${md.length ? `<p class="cmp-res">${res.filter(r => r.igual).length} de ${md.length} peças iguais · ${res.filter(r => r.n && !r.igual).length} com diferença · ${res.filter(r => !r.n).length + sobra.length} sem par</p>
        <div class="tbl-wrap"><table class="cmp-tab"><thead><tr><th>Marcenaria Diferente</th><th>Corte Exato</th><th>Diferença (comp. / larg. / qtd)</th></tr></thead><tbody>
          ${res.map(r => `<tr class="${r.igual ? 'ok' : r.n ? 'dif' : 'falta'}"><td>${esc(r.p.nome)}<small>${r.p.q} × ${fmtN(r.p.c, 1)} × ${fmtN(r.p.l, 1)}</small></td><td>${r.n ? `${esc(r.n.nome)}<small>${r.n.q} × ${fmtN(r.n.c, 1)} × ${fmtN(r.n.l, 1)}</small>` : '<i>não encontrada</i>'}</td><td>${r.igual ? '✓ igual' : r.n ? [dif(r.n.c - r.p.c) || '0', dif(r.n.l - r.p.l) || '0', dif(r.n.q - r.p.q) || '0'].join(' / ') : '—'}</td></tr>`).join('')}
          ${sobra.map(n => `<tr class="falta"><td><i>não tem na MD</i></td><td>${esc(n.nome)}<small>${n.q} × ${fmtN(n.c, 1)} × ${fmtN(n.l, 1)}</small></td><td>—</td></tr>`).join('')}
        </tbody></table></div>
        <p class="muted small">Diferença positiva: nossa peça está maior. Ajuste os descontos e folgas em Preferências de Construção e compare de novo.</p>` : '<p class="muted small">Dica: na MD, abra a Lista de Peças do mesmo móvel, selecione as linhas, copie e cole aqui.</p>'}
      </div><div class="ed-pe"><button class="btn sec" id="cmpPref">Preferências de Construção</button><button class="btn ed-ok" id="cmpOk">Fechar</button></div></div>`;
    f.querySelector('.ad-x').addEventListener('click', fechar); f.querySelector('#cmpOk').addEventListener('click', fechar);
    f.querySelector('#cmpPref').addEventListener('click', () => { fechar(); if (typeof abrirPrefConstrucao === 'function') abrirPrefConstrucao(m.tipo); });
    const ta = f.querySelector('#cmpTxt'); ta.addEventListener('change', () => { if (ta.value === f._txt) return; f._txt = ta.value; setTimeout(desenhar, 0); }); ta.addEventListener('paste', () => setTimeout(() => { if (!ta.isConnected || ta.value === f._txt) return; f._txt = ta.value; desenhar(); f.querySelector('#cmpTxt')?.focus(); }, 0));
  };
  f.addEventListener('pointerdown', e => { if (e.target === f) fechar(); });
  document.body.appendChild(f); desenhar(); f.querySelector('#cmpTxt').focus();
}
/* ---------- ficha para marketplace ---------- */
function custoModulo(m) {
  const cfg = db.cfg, r = gerarModulo(m, cfg), area = cfg.chapaC * cfg.chapaL;
  let w = r.pecas.reduce((s2, pc) => s2 + pc.q * pc.c * pc.l / area * precoChapa(pc.mat, cfg) * 1.15 + (pc.fita ? pc.q * (pc.fita.c * pc.c + pc.fita.l * pc.l) / 1000 * precoFita(pc.fita.cor, cfg) : 0), 0);
  const f = r.ferr || {};
  w += (f.dob || 0) * cfg.precoDobradica + (f.dob90 || 0) * cfg.precoDob90 + (f.corr || 0) * cfg.precoCorredica + (f.pux || 0) * cfg.precoPuxador + (f.pist || 0) * cfg.precoPistao + (f.cab || 0) * cfg.precoCabideiro + (f.pit || 0) * cfg.precoPitao + cfg.kitModulo * 0.5;
  const q = m.qtd || 1, custo = w * (1 + cfg.maoObra / 100);
  return {mat:w, custo, pecas:r.pecas.reduce((s2, p) => s2 + p.q, 0), q};
}
async function fichaMarketplace(m) {
  const cfg = db.cfg, c = custoModulo(m), T = TIPOS[m.tipo] || {};
  const taxa = +cfg.taxaMarketplace || 0, margem = +cfg.margem || 0, imp = +cfg.impostos || 0;
  const preco = c.custo * (1 + margem / 100) / Math.max(0.05, 1 - (taxa + imp) / 100);
  const bb = kindDe(m.tipo) === 'nichoDec' ? nichoBBox(m) : {w:m.L, h:m.A};
  const medidas = `${fmtN(Math.round(bb.w / 10))} × ${fmtN(Math.round(bb.h / 10))} × ${fmtN(Math.round(m.P / 10))} cm`;
  const cor = m.cor || 'Branco';
  let F = {titulo:`${m.nome} MDF ${m.esp} mm ${cor} ${medidas.replace(/ /g, '')}`.slice(0, 60),
    desc:`${m.nome} em MDF de ${m.esp} mm na cor ${cor}, com bordas acabadas em fita. Medidas: ${medidas} (largura × altura × profundidade). ${m.fundo ? 'Com fundo. ' : ''}${m.pos === 'parede' ? 'Acompanha kit de fixação para parede. ' : ''}Produzido sob medida pela Corte Exato, com corte em CNC e acabamento de marcenaria.`,
    itens:[`Material: MDF ${m.esp} mm ${cor}`, `Medidas: ${medidas}`, `Peças: ${c.pecas} (${m.fundo ? 'com' : 'sem'} fundo)`, m.pos === 'parede' ? 'Fixação: parede (parafusos e buchas inclusos)' : 'Uso: apoiado no chão', 'Envio desmontado ou montado, conforme anúncio'],
    tags:['nicho', 'mdf', 'decoração', T.cat === 'estantes' ? 'prateleira' : 'móvel planejado', cor.toLowerCase()]};
  document.querySelector('.mk-fundo')?.remove();
  const f = document.createElement('div'); f.className = 'ad-fundo mk-fundo';
  const fechar = () => f.remove();
  const img = typeof thumbModulo === 'function' ? thumbModulo({tipo:m.tipo, extra:{...m, id:'mk'}, base:true}) : null;
  const desenhar = (carregando) => {
    f.innerHTML = `<div class="ad-modal mk-modal" role="dialog" aria-modal="true" aria-labelledby="mkTit"><div class="ad-cab"><h2 id="mkTit">Ficha para marketplace</h2><button class="ad-x" aria-label="Fechar">×</button></div>
      <div class="mk-corpo">
        <div class="mk-esq">${img ? `<img src="${img}" alt="Imagem 3D do produto">` : ''}<button class="btn sec" id="mkImg" ${img ? '' : 'disabled'}>Baixar imagem 3D</button>
          <div class="mk-precos"><div><span>Custo (material + mão de obra)</span><b>${fmtR(c.custo)}</b></div><div><span>Preço sugerido (margem ${fmtN(margem)}%, taxa ${fmtN(taxa)}%, impostos ${fmtN(imp)}%)</span><b class="mk-preco">${fmtR(preco)}</b></div><div><span>Você recebe, tirando taxa e impostos</span><b>${fmtR(preco * (1 - (taxa + imp) / 100))}</b></div></div>
          <p class="muted small">A taxa do marketplace e os preços ficam em Precificação.</p></div>
        <div class="mk-dir">
          <label class="f"><span>Título (até 60 caracteres)</span><input class="in" id="mkTit2" maxlength="60" value="${esc(F.titulo)}"></label>
          <label class="f"><span>Descrição</span><textarea class="in" id="mkDesc" rows="6">${esc(F.desc)}</textarea></label>
          <label class="f"><span>Ficha técnica (uma por linha)</span><textarea class="in" id="mkItens" rows="5">${esc(F.itens.join('\n'))}</textarea></label>
          <label class="f"><span>Palavras-chave</span><input class="in" id="mkTags" value="${esc(F.tags.join(', '))}"></label>
        </div></div>
      <div class="ed-pe">${temClaude() ? `<button class="btn sec" id="mkCl" ${carregando ? 'disabled' : ''}>${carregando ? 'Escrevendo…' : '✦ Melhorar com o Claude'}</button>` : ''}<button class="btn sec" id="mkCopiar">Copiar tudo</button><button class="btn ed-ok" id="mkOk">Fechar</button></div></div>`;
    const v = q => f.querySelector(q);
    v('.ad-x').addEventListener('click', fechar); v('#mkOk').addEventListener('click', fechar);
    const ler = () => { F.titulo = v('#mkTit2').value; F.desc = v('#mkDesc').value; F.itens = v('#mkItens').value.split('\n').filter(Boolean); F.tags = v('#mkTags').value.split(',').map(x => x.trim()).filter(Boolean); };
    v('#mkImg')?.addEventListener('click', () => baixar(`${ascii(m.nome)} 3D.jpg`, dataURLparaBytes(img)));
    v('#mkCopiar').addEventListener('click', async () => { ler(); const tx = `${F.titulo}\n\n${F.desc}\n\nFicha técnica:\n${F.itens.map(i => '• ' + i).join('\n')}\n\nPalavras-chave: ${F.tags.join(', ')}\nPreço sugerido: ${fmtR(preco)}`; try { await navigator.clipboard.writeText(tx); toast('Ficha copiada'); } catch (e) { toast('Não consegui copiar; selecione o texto.'); } });
    v('#mkCl')?.addEventListener('click', async () => {
      ler(); desenhar(true);
      try {
        const pedido = `Você escreve anúncios de móveis de MDF para Mercado Livre e Shopee, em português do Brasil, claros e sem exageros. Produto: ${m.nome}; MDF ${m.esp} mm cor ${cor}; medidas ${medidas}; ${m.fundo ? 'com fundo' : 'sem fundo'}; ${m.pos === 'parede' ? 'de parede' : 'de chão'}; ${c.pecas} peças. Responda SOMENTE com JSON: {"titulo":"até 60 caracteres, com o produto, material, cor e medida","descricao":"3 parágrafos curtos: o que é, onde usar, material e acabamento","itens":["5 a 7 linhas de ficha técnica"],"tags":["8 palavras-chave de busca"]}`;
        let r;
        if (CL.sample) r = await CL.sample.json(pedido, {});
        else { const resp = await fetch('https://api.anthropic.com/v1/messages', {method:'POST', headers:{'content-type':'application/json', 'x-api-key':chaveApi(), 'anthropic-version':'2023-06-01', 'anthropic-dangerous-direct-browser-access':'true'}, body:JSON.stringify({model:modeloApi(), max_tokens:1200, messages:[{role:'user', content:pedido}]})}); const dj = await resp.json(); r = JSON.parse((dj.content || []).filter(b => b.type === 'text').map(b => b.text).join('').replace(/```json|```/g, '').trim()); }
        if (r && r.titulo) F = {titulo:String(r.titulo).slice(0, 60), desc:String(r.descricao || F.desc), itens:(r.itens || F.itens).map(String), tags:(r.tags || F.tags).map(String)};
      } catch (e) { toast('O Claude não respondeu agora; a ficha automática continua.'); }
      desenhar(false);
    });
  };
  f.addEventListener('pointerdown', e => { if (e.target === f) fechar(); });
  document.body.appendChild(f); desenhar(false);
}
/* ---------- conflitos no ambiente 3D ---------- */
function conflitos3D() {
  const a = ambAtual(), itens = [];
  a.modulos.forEach(m => { const g = A3.grupos.get(m.id); if (!g || m.cx == null) return; const f = footprint3D(m, g), y0 = y0Item(m); itens.push({it:m, mod:true, x0:m.cx - f.w / 2, x1:m.cx + f.w / 2, z0:m.cz - f.d / 2, z1:m.cz + f.d / 2, y0, y1:y0 + g.userData.h}); });
  const OBST = ['portas', 'estrut', 'obra'];
  (a.decor || []).forEach(d => { const def = defDecor(d.dk); if (!def || !OBST.includes(def.cat) || d.oculto3d) return; const f = footprint3D(d, null); itens.push({it:d, mod:false, x0:d.cx - f.w / 2, x1:d.cx + f.w / 2, z0:d.cz - f.d / 2, z1:d.cz + f.d / 2, y0:d.y || 0, y1:(d.y || 0) + d.h, obra:def.cat === 'obra'}); });
  const out = [], sob = (a0, a1, b0, b1) => Math.min(a1, b1) - Math.max(a0, b0);
  for (let i = 0; i < itens.length; i++) for (let j = i + 1; j < itens.length; j++) {
    const A = itens[i], B = itens[j]; if (!A.mod && !B.mod) continue;
    const ox = sob(A.x0, A.x1, B.x0, B.x1), oz = sob(A.z0, A.z1, B.z0, B.z1), oy = sob(A.y0, A.y1, B.y0, B.y1);
    const folga = (A.obra || B.obra) ? -1 : 8;
    if (ox > folga && oz > folga && oy > folga) out.push({a:A.it, b:B.it, obra:A.obra || B.obra});
  }
  return out;
}
function avisoConflitos3D() {
  let el = $('#a3Conf'); const pal = $('#a3Palco'); if (!pal) return;
  if (!el) { el = document.createElement('button'); el.id = 'a3Conf'; el.className = 'a3-conf'; pal.appendChild(el); el.addEventListener('click', () => { const c = conflitos3D(); if (!c.length) return; A3._ic = ((A3._ic || 0) + 1) % c.length; const x = c[A3._ic]; A3.sel = (x.a.dk ? x.b : x.a).id; atualizarSel3D(); listaMod3D(); listaDecor3D(); render3DA(); toast(`${x.a.nome} × ${x.b.nome}${x.obra ? ' (ponto da obra: confira tomada, água ou abertura)' : ''}`); }); }
  const c = conflitos3D();
  el.hidden = !c.length; el.innerHTML = `⚠ ${plural(c.length, 'conflito', 'conflitos')} no ambiente`;
  el.title = c.slice(0, 6).map(x => `${x.a.nome} × ${x.b.nome}`).join('\n');
}
function abrirCatDecor(cat) {
  document.querySelector('.dc-fundo')?.remove();
  const f = document.createElement('div'); f.className = 'ad-fundo dc-fundo'; f._cat = cat || null; f._q = '';
  const fechar = () => { f.remove(); document.removeEventListener('keydown', esc1); };
  const esc1 = e => { if (e.key === 'Escape') fechar(); };
  document.addEventListener('keydown', esc1);
  const desenhar = () => {
    const q = semAc(f._q).trim();
    const meus = (db.minhasDecor || []).map(md => defDecor('u:' + md.id)).filter(Boolean);
    const todos = [...meus, ...Object.values(DECOR_DEF)];
    const nomeCat = d => d.cat === 'meus' ? 'Meus itens' : DECOR_CATS.find(c => c[0] === d.cat)[1];
    const itens = todos.filter(d => (q ? semAc(d.nome + ' ' + nomeCat(d)).includes(q) : d.cat === f._cat));
    const mostraItens = q || f._cat;
    f.innerHTML = `<div class="ad-modal dc-modal" role="dialog" aria-modal="true" aria-labelledby="dcTit">
      <div class="ad-cab"><h2 id="dcTit">${f._cat && !q ? `<button class="dc-volta" id="dcVolta" aria-label="Voltar">‹</button>${f._cat === 'meus' ? 'Meus itens' : DECOR_CATS.find(c => c[0] === f._cat)[1]}` : 'Decorações'}</h2><button class="ad-x" aria-label="Fechar">×</button></div>
      <div class="dc-busca"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="dcQ" type="search" placeholder="Buscar" value="${esc(f._q)}" aria-label="Buscar decoração"></div>
      ${f._cat === 'meus' && !q ? `<div class="dc-enviar"><button class="dc-env" data-env="img"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 9"/></svg><span><b>Enviar imagem</b><small>PNG, JPG ou WEBP baixado da internet ou foto. Vira objeto em pé, quadro ou revestimento.</small></span></button>
        <button class="dc-env" data-env="glb"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10"/></svg><span><b>Enviar objeto 3D (.glb)</b><small>Modelo 3D de verdade (ex.: baixado do Sketchfab ou exportado do SketchUp como glTF).</small></span></button></div>` : ''}
      <div class="dc-grade ${mostraItens ? 'itens' : ''}">${mostraItens
        ? (itens.map(d => { const md = d.cat === 'meus' && minhaDecor(d.k.slice(2)); return `<div class="dc-item-w"><button class="dc-item" data-dk="${d.k}"><span class="dc-img">${md ? (md.tipo === 'img' ? `<img alt="" data-arq="${md.id}">` : '<svg viewBox="0 0 24 24" fill="none" stroke="#3B4FE0" stroke-width="1.4" stroke-linejoin="round" style="width:56px;height:56px"><path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10"/></svg>') : `<img alt="" data-dth="${d.k}">`}</span><span>${esc(d.nome)}</span><small>${md ? ({recorte:'Objeto em pé', quadro:'Quadro', textura:'Revestimento de parede', piso:'Revestimento de piso', objeto:'Objeto 3D'})[md.modo] + ' · ' : ''}${fmtN(d.w)} × ${fmtN(d.h)} × ${fmtN(d.d)} mm</small></button>${md ? `<button class="dc-del" data-mdel="${md.id}" aria-label="Apagar ${esc(md.nome)} da biblioteca" title="Apagar da biblioteca">${IC3.lixo}</button>` : ''}</div>`; }).join('') || (f._cat === 'meus' ? '<p class="muted">Você ainda não enviou nenhuma decoração. Use os botões acima.</p>' : '<p class="muted">Nada encontrado.</p>'))
        : [['meus', 'Meus itens', 'M12 3l4 4h-3v6h-2V7H8zM4 15h2v4h12v-4h2v6H4z'], ...DECOR_CATS].map(([k, n, ic]) => `<button class="dc-cat ${k === 'meus' ? 'dc-meus' : ''}" data-dc="${k}"><svg viewBox="0 0 24 24" fill="currentColor"><path d="${ic}"/></svg><span>${n}</span>${k === 'meus' ? `<small>Sua imagem ou objeto 3D</small>` : ''}</button>`).join('')}</div></div>`;
    f.querySelector('.ad-x').addEventListener('click', fechar);
    f.querySelector('#dcVolta')?.addEventListener('click', () => { f._cat = null; desenhar(); });
    const qi = f.querySelector('#dcQ'); qi.addEventListener('input', () => { f._q = qi.value; const pos = qi.selectionStart; desenhar(); const n = f.querySelector('#dcQ'); n.focus(); n.setSelectionRange(pos, pos); });
    f.querySelectorAll('[data-dc]').forEach(b => b.addEventListener('click', () => { f._cat = b.dataset.dc; desenhar(); }));
    f.querySelectorAll('[data-dk]').forEach(b => b.addEventListener('click', () => { fechar(); adicionarDecor(b.dataset.dk); }));
    f.querySelectorAll('[data-env]').forEach(b => b.addEventListener('click', () => { fechar(); abrirEnviarMinha(b.dataset.env); }));
    f.querySelectorAll('[data-mdel]').forEach(b => b.addEventListener('click', async () => {
      const id = b.dataset.mdel, md = minhaDecor(id), usado = db.projetos.some(p => p.ambientes.some(a => (a.decor || []).some(d => d.dk === 'u:' + id)));
      if (!confirm(`Apagar “${md.nome}” da biblioteca?${usado ? ' Ele também sai dos ambientes onde foi usado.' : ''}`)) return;
      db.minhasDecor = db.minhasDecor.filter(x => x.id !== id);
      db.projetos.forEach(p => p.ambientes.forEach(a => { if (a.decor) a.decor = a.decor.filter(d => d.dk !== 'u:' + id); }));
      IDB.del(id); ARQ.delete(id); TEX_U.delete(id); GLB_U.delete(id);
      if (CL.db && CL.uid && md.nuvem) { try { await CL.db.doc(`data/users/${CL.uid}/arquivos/${id}`).delete(); } catch (e) {} }
      salvar(); desenhar(); if (amb3dAberto()) montarAmb3D();
    }));
    f.querySelectorAll('img[data-arq]').forEach(im => obterArquivo(im.dataset.arq).then(u => { if (u && im.isConnected) im.src = u; }));
    const imgs = [...f.querySelectorAll('img[data-dth]')];
    const passo = () => { const im = imgs.shift(); if (!im) return; if (im.isConnected) { try { const u = thumbDecor(im.dataset.dth); if (u) im.src = u; } catch (e) {} } setTimeout(passo, 0); };
    passo();
  };
  f.addEventListener('pointerdown', e => { if (e.target === f) fechar(); });
  document.body.appendChild(f); desenhar(); f.querySelector('#dcQ').focus();
}
function listaMod3D() {
  const a = ambAtual(), c = $('#a3ModCorpo'); if (!c) return;
  c.innerHTML = `<button class="a3-addmod" id="a3AddMod">+ Adicionar Módulo/ Item</button>
    <div class="a3-lista">${a.modulos.map(m => `<div class="a3-li ${A3.sel === m.id ? 'sel' : ''} ${m.oculto3d ? 'oc' : ''}" data-li="${m.id}">
      <button class="a3-mini" data-vis="${m.id}" title="${m.oculto3d ? 'Mostrar no 3D' : 'Ocultar no 3D'}">${m.oculto3d ? IC3.olhoX : IC3.olho}</button>
      <span class="a3-mic">${iconeTipo(m.tipo)}</span><button class="a3-mnome" data-esc="${m.id}">${esc(m.nome)}</button>
      <button class="a3-mini" data-trava="${m.id}" title="${m.trava ? 'Destravar' : 'Travar posição'}" aria-pressed="${!!m.trava}">${m.trava ? IC3.cadF : IC3.cad}</button>
      <button class="a3-mini azul" data-ed="${m.id}" title="Editar">${IC3.edit}</button>
      <button class="a3-mini" data-del="${m.id}" title="Remover">${IC3.lixo}</button></div>`).join('') || '<p class="muted small" style="padding:8px 12px">Nenhum módulo neste ambiente.</p>'}</div>
    ${a.modulos.length ? `<button class="a3-limpar" id="a3Limpar">${IC3.lixo} Limpar Módulos</button>` : ''}`;
  c.querySelector('#a3AddMod').addEventListener('click', () => abrirTipos());
  c.querySelector('#a3Limpar')?.addEventListener('click', () => { if (!confirm('Remover todos os módulos deste ambiente?')) return; guardar3D(); a.modulos = []; A3.sel = null; salvar(); montarAmb3D(); toast('Módulos removidos', () => desfazer3D(-1)); });
  c.querySelectorAll('[data-esc]').forEach(b => b.addEventListener('click', () => { A3.sel = b.dataset.esc; atualizarSel3D(); listaMod3D(); render3DA(); }));
  c.querySelectorAll('[data-vis]').forEach(b => b.addEventListener('click', () => { const m = a.modulos.find(x => x.id === b.dataset.vis); guardar3D(); if (m.oculto3d) delete m.oculto3d; else m.oculto3d = true; salvar(); montarAmb3D(); }));
  c.querySelectorAll('[data-trava]').forEach(b => b.addEventListener('click', () => { const m = a.modulos.find(x => x.id === b.dataset.trava); m.trava = !m.trava; salvar(); listaMod3D(); }));
  c.querySelectorAll('[data-ed]').forEach(b => b.addEventListener('click', () => abrirEditor(b.dataset.ed)));
  c.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => { A3.sel = b.dataset.del; acao3D('lixo'); }));
}
const PISOS3D = [['madeira', 'Madeira natural'], ['madeiraEscura', 'Madeira escura'], ['carvalho', 'Carvalho claro'], ['madeiraCinza', 'Madeira cinza'], ['porcelanato', 'Porcelanato'], ['cimento', 'Cimento queimado'], ['#E9E6E0', 'Branco gelo'], ['#8E8A84', 'Cinza']];
const CORES3D = [['#F2F2F0', 'Branco'], ['#EDEDEA', 'Gelo'], ['#F6F1E7', 'Off-white'], ['#E8DCCB', 'Areia'], ['#DDE3E6', 'Azul claro'], ['#CFD6CF', 'Verde sálvia'], ['#E6D2C8', 'Rosado'], ['#9AA3A8', 'Cinza'], ['#4F5A61', 'Grafite']];
function ambUI3D() {
  const a = ambAtual(), S = salaDe(a), c = $('#a3AmbCorpo'); if (!c) return;
  const prev = k => k === 'piso' ? `<span class="a3-prev" style="background-image:url(${canvasPiso(S.piso).toDataURL('image/jpeg', 0.7)})"></span>` : `<span class="a3-prev" style="background:${S[k]}"></span>`;
  c.innerHTML = `<div class="a3-amb">
    <div class="a3-chks"><label><input type="checkbox" id="a3Par" ${S.paredes ? 'checked' : ''}> Exibir Paredes</label><label><input type="checkbox" id="a3Grade" ${S.grade ? 'checked' : ''}> Exibir Grades Guia</label></div>
    <div class="a3-dims">${[['L', 'Comprimento'], ['P', 'Largura'], ['H', 'Altura']].map(([k, r]) => `<label><span>${r}:</span><span class="a3-in"><input data-sala="${k}" inputmode="numeric" value="${S[k]}" aria-label="${r} em mm"><small>mm</small></span></label>`).join('')}</div>
    <div class="a3-dims a3-cores3">${[['piso', 'Cor do Chão'], ['teto', 'Cor do Teto'], ['parede', 'Cor da Parede']].map(([k, r]) => `<div><span>${r}</span><button class="a3-sw" data-sw="${k}" aria-expanded="${A3.abreSw === k}" aria-label="${r}">${prev(k)}</button></div>`).join('')}</div>
    ${A3.abreSw ? `<div class="a3-opc">${(A3.abreSw === 'piso' ? PISOS3D : CORES3D).map(([v, n]) => `<button data-op3="${v}" aria-pressed="${S[A3.abreSw] === v}" title="${n}"><span style="${A3.abreSw === 'piso' ? `background-image:url(${canvasPiso(v).toDataURL('image/jpeg', 0.6)})` : `background:${v}`}"></span><small>${n}</small></button>`).join('')}
      <label class="a3-outra"><span>Outra cor</span><input type="color" id="a3CorLivre" value="${/^#/.test(S[A3.abreSw]) ? S[A3.abreSw] : '#cccccc'}"></label></div>` : ''}
    <button class="a3-avanc" id="a3Avanc">Editar ambiente avançado <span class="a3-novo">Novo</span></button></div>`;
  c.querySelector('#a3Par').addEventListener('change', e => { guardar3D(); S.paredes = e.target.checked; salvar(); montarAmb3D(); });
  c.querySelector('#a3Grade').addEventListener('change', e => { S.grade = e.target.checked; salvar(); montarAmb3D(); });
  c.querySelectorAll('[data-sala]').forEach(i => { i.addEventListener('change', () => { const v = parseInt(i.value.replace(/\D/g, ''), 10); if (!(v > 0)) { i.value = S[i.dataset.sala]; return; } guardar3D(); S[i.dataset.sala] = clamp(v, 800, 30000); salvar(); montarAmb3D(); }); i.addEventListener('keydown', e => { if (e.key === 'Enter') i.blur(); }); });
  c.querySelectorAll('[data-sw]').forEach(b => b.addEventListener('click', () => { A3.abreSw = A3.abreSw === b.dataset.sw ? null : b.dataset.sw; ambUI3D(); }));
  c.querySelectorAll('[data-op3]').forEach(b => b.addEventListener('click', () => { guardar3D(); S[A3.abreSw] = b.dataset.op3; salvar(); montarAmb3D(); }));
  c.querySelector('#a3CorLivre')?.addEventListener('change', e => { guardar3D(); S[A3.abreSw] = e.target.value; salvar(); montarAmb3D(); });
  c.querySelector('#a3Avanc').addEventListener('click', () => ambAvancado3D());
}
function ambAvancado3D() {
  const a = ambAtual(), S = salaDe(a);
  document.querySelector('.a3av-fundo')?.remove();
  const f = document.createElement('div'); f.className = 'ad-fundo a3av-fundo';
  const W = JSON.parse(JSON.stringify({L:S.L, P:S.P, H:S.H, muros:S.muros, espParede:S.espParede, fundo:S.fundo || '#E4E8F6'}));
  const fechar = () => f.remove();
  const desenhar = () => {
    const esc = 220 / Math.max(W.L, W.P), w = W.L * esc, d = W.P * esc, ox = (260 - w) / 2, oy = (260 - d) / 2, ep = Math.max(4, W.espParede * esc);
    const parede = (k, x, y, ww, hh) => `<rect x="${x}" y="${y}" width="${ww}" height="${hh}" class="${W.muros[k] ? 'av-on' : 'av-off'}" data-mur="${k}"><title>${W.muros[k] ? 'Clique para tirar esta parede' : 'Clique para colocar esta parede'}</title></rect>`;
    f.innerHTML = `<div class="ad-modal a3av" role="dialog" aria-modal="true" aria-labelledby="avTit">
      <div class="ad-cab"><h2 id="avTit">Editar ambiente avançado</h2><button class="ad-x" aria-label="Fechar">×</button></div>
      <div class="a3av-corpo">
        <div class="a3av-planta"><svg viewBox="0 0 260 290" role="img" aria-label="Planta do ambiente">
          <rect x="${ox}" y="${oy}" width="${w}" height="${d}" fill="#C9A77E"/>
          ${parede('fundo', ox - ep, oy - ep, w + 2 * ep, ep)}${parede('frente', ox - ep, oy + d, w + 2 * ep, ep)}${parede('esq', ox - ep, oy, ep, d)}${parede('dir', ox + w, oy, ep, d)}
          <text x="130" y="${oy - ep - 6}" text-anchor="middle" class="av-tx">Fundo · ${fmtN(W.L)} mm</text>
          <text x="130" y="${oy + d + ep + 14}" text-anchor="middle" class="av-tx">Frente (lado da câmera)</text>
          <text x="${ox - ep - 6}" y="${oy + d / 2}" text-anchor="end" class="av-tx" transform="rotate(-90 ${ox - ep - 6} ${oy + d / 2})">${fmtN(W.P)} mm</text>
        </svg><p class="muted small">Clique numa parede da planta para tirar ou colocar. Sem a parede da frente e das laterais, o ambiente fica como uma vitrine aberta.</p></div>
        <div class="a3av-lado">
          ${[['L', 'Comprimento (parede do fundo)'], ['P', 'Largura (profundidade)'], ['H', 'Altura (pé-direito)'], ['espParede', 'Espessura das paredes']].map(([k, r]) => `<label class="f"><span>${r}</span><div class="in-mm"><input class="in" data-av="${k}" inputmode="numeric" value="${W[k]}"></div></label>`).join('')}
          <span class="a3-rotulo">Paredes</span>
          <div class="a3av-muros">${[['fundo', 'Fundo'], ['esq', 'Esquerda'], ['dir', 'Direita'], ['frente', 'Frente']].map(([k, r]) => `<label><input type="checkbox" data-mk="${k}" ${W.muros[k] ? 'checked' : ''}> ${r}</label>`).join('')}</div>
          <label class="f"><span>Cor do fundo da cena</span><input type="color" id="avFundo" value="${W.fundo}" class="a3av-cor"></label>
          <div class="a3av-atalhos"><span class="a3-rotulo">Tamanhos comuns</span>${[['Cozinha pequena', 3000, 2500], ['Cozinha', 4000, 3000], ['Quarto', 3500, 3500], ['Sala', 5000, 4000], ['Closet', 2500, 2000]].map(([n, L, P]) => `<button data-pre="${L}x${P}">${n} <small>${L / 1000} × ${P / 1000} m</small></button>`).join('')}</div>
        </div>
      </div>
      <div class="ed-pe"><button class="btn sec" id="avCanc">Cancelar</button><button class="btn ed-ok" id="avOk">Aplicar</button></div></div>`;
    f.querySelector('.ad-x').addEventListener('click', fechar); f.querySelector('#avCanc').addEventListener('click', fechar);
    f.querySelectorAll('[data-av]').forEach(i => i.addEventListener('change', () => { const v = parseInt(i.value.replace(/\D/g, ''), 10); if (v > 0) W[i.dataset.av] = i.dataset.av === 'espParede' ? clamp(v, 30, 400) : clamp(v, 800, 30000); desenhar(); }));
    f.querySelectorAll('[data-mur]').forEach(r => r.addEventListener('click', () => { W.muros[r.dataset.mur] = !W.muros[r.dataset.mur]; desenhar(); }));
    f.querySelectorAll('[data-mk]').forEach(i => i.addEventListener('change', () => { W.muros[i.dataset.mk] = i.checked; desenhar(); }));
    f.querySelector('#avFundo').addEventListener('change', e => { W.fundo = e.target.value; });
    f.querySelectorAll('[data-pre]').forEach(b => b.addEventListener('click', () => { const [L, P] = b.dataset.pre.split('x').map(Number); W.L = L; W.P = P; desenhar(); }));
    f.querySelector('#avOk').addEventListener('click', () => { guardar3D(); Object.assign(S, W); S.paredes = Object.values(W.muros).some(Boolean); salvar(); fechar(); montarAmb3D(true); toast('Ambiente atualizado'); });
  };
  f.addEventListener('pointerdown', e => { if (e.target === f) fechar(); });
  document.body.appendChild(f); desenhar();
}
function mostrarUI3D() {
  const c = $('#a3MostCorpo'); if (!c) return;
  const it = [['raioX', 'Raio X', '(atalho X)'], ['portas', 'Portas e Frentes', ''], ['arestas', 'Arestas', '(atalho A)'], ['dist', 'Distâncias', '']];
  c.innerHTML = it.map(([k, r, d]) => `<label class="a3-chk"><span>${r} <small>${d}</small></span><input type="checkbox" data-mo="${k}" ${A3[k] ? 'checked' : ''}></label>`).join('');
  c.querySelectorAll('[data-mo]').forEach(i => i.addEventListener('change', () => { A3[i.dataset.mo] = i.checked; montarAmb3D(); }));
}

/* ---------- PDF da proposta ---------- */
function gerarPDF() {
  if (!window.jspdf || !CE.libera('Os PDFs')) { toast('O gerador de PDF não carregou. Verifique a conexão.'); return; }
  const {jsPDF} = window.jspdf, doc = new jsPDF({unit:'mm', format:'a4'});
  const p = projAtual(), c = calcular(), cfg = db.cfg;
  const ambOrig = p.ambAtual;
  doc.setFillColor(242, 184, 7); doc.rect(0, 0, 210, 7, 'F');
  let y = 19;
  doc.setTextColor(30, 39, 45); doc.setFont('helvetica', 'bold'); doc.setFontSize(18); doc.text(cfg.empresa || 'Corte Exato', 15, y);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5);
  if (cfg.contato) doc.text(cfg.contato, 15, y + 5.5);
  doc.text('Proposta de móveis planejados', 195, y - 1, {align:'right'});
  doc.text(new Date().toLocaleDateString('pt-BR'), 195, y + 4.5, {align:'right'});
  y += 14; doc.setDrawColor(210, 217, 214); doc.line(15, y, 195, y); y += 7;
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold'); doc.text('Cliente:', 15, y); doc.setFont('helvetica', 'normal'); doc.text(p.cliente || '-', 33, y);
  doc.setFont('helvetica', 'bold'); doc.text('Projeto:', 110, y); doc.setFont('helvetica', 'normal'); doc.text(doc.splitTextToSize(p.nome || '-', 66)[0], 128, y);
  y += 8;
  p.ambientes.forEach(a => {
    if (!a.modulos.length) return;
    if (y + 120 > 280) { doc.addPage(); y = 20; }
    doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.text(a.nome, 15, y); y += 4;
    p.ambAtual = a.id;
    const img = capturar(1600, 900, true);
    if (img) { doc.addImage(img, 'JPEG', 15, y, 180, 101.25); y += 105; }
    doc.setFillColor(243, 245, 244); doc.rect(15, y, 180, 8, 'F');
    doc.setFontSize(9.5);
    doc.text('Módulo', 17, y + 5.4); doc.text('Medidas (mm)', 78, y + 5.4); doc.text('Descrição', 112, y + 5.4); doc.text('Valor', 193, y + 5.4, {align:'right'});
    y += 8; doc.setFont('helvetica', 'normal');
    a.modulos.forEach(m => {
      const desc = doc.splitTextToSize(`${detalhesMod(m)}. Caixa ${m.cor}, frente ${m.corFrente}.`, 58);
      const alt = Math.max(7, desc.length * 4.4 + 3);
      if (y + alt > 272) { doc.addPage(); y = 20; }
      doc.text(doc.splitTextToSize(m.nome, 58), 17, y + 5);
      doc.text(resumoCampos(m.tipo, m), 78, y + 5);
      doc.text(desc, 112, y + 5);
      doc.text(fmtR(c.valorMod[m.id]), 193, y + 5, {align:'right'});
      y += alt; doc.line(15, y, 195, y);
    });
    y += 10;
  });
  p.ambAtual = ambOrig;
  if (y + 40 > 285) { doc.addPage(); y = 20; }
  doc.setFillColor(242, 184, 7); doc.rect(110, y, 85, 13, 'F');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.text('Total', 114, y + 8.4);
  doc.setFontSize(15); doc.text(fmtR(c.orc.total), 191, y + 8.8, {align:'right'});
  doc.setFontSize(10); doc.setFont('helvetica', 'normal');
  const cond = [`Prazo de entrega: ${cfg.prazo}`, `Pagamento: ${cfg.pagamento}`, `Validade da proposta: ${cfg.validade} dias`, 'Materiais: MDF com fita de borda, dobradiças com amortecedor e corrediças telescópicas.'];
  let yc = y + 4;
  cond.forEach(l => { const t = doc.splitTextToSize(l, 90); doc.text(t, 15, yc); yc += t.length * 4.6 + 1; });
  baixar(`Proposta ${ascii(p.nome)}.pdf`, doc.output('arraybuffer'));
  if (abaAtual === '3d') montarCena(true);
}

/* ---------- conexão com o Claude ---------- */
// O Claude grava pedidos em data/users/<id>/claude/pedidos (Artifact write_db com "me");
// a página lê, mostra na tela inicial e monta o projeto. Dentro do projeto, "Montar com o Claude" usa o sample.
const CL = {db:null, uid:null, sample:null, pend:[]};
const CAMPOS_CLAUDE = ['nome', 'L', 'A', 'P', 'L2', 'esp', 'espFrente', 'prat', 'portas', 'gav', 'gavInt', 'pos', 'elev', 'qtd', 'tamp', 'frente', 'fundo', 'cor', 'corFrente', 'ripa', 'nFrisos', 'ripaLarga', 'altInf', 'altForno', 'altMicro', 'infTipo', 'nichoSup', 'portaCanto', 'ladoCanto', 'vaos', 'vaosZig', 'desloc', 'nEscada', 'medTotal', 'posBaseM', 'posTopoM'];
const TEXTO_CLAUDE = ['nome', 'pos', 'tamp', 'frente', 'infTipo', 'ladoCanto'];
function catalogoClaude() {
  return Object.keys(TIPOS).filter(k => TIPOS[k].cat !== 'legado').map(k => { const t = TIPOS[k]; return `${k} | ${t.nome} | ${(CATS.find(c => c.id === t.cat) || {}).nome || t.cat} | ${t.L || ''}×${t.A || ''}${t.P ? '×' + t.P : ''}${t.L2 ? ', L2 ' + t.L2 : ''} | ${t.desc}`; }).join('\n');
}
function modDoClaude(x) {
  if (!x || typeof x !== 'object' || !TIPOS[x.tipo] || TIPOS[x.tipo].cat === 'legado') return null;
  const e = {};
  CAMPOS_CLAUDE.forEach(k => {
    const v = x[k]; if (v === undefined || v === null || v === '') return;
    if (k === 'cor' || k === 'corFrente') { if (CORES[v]) e[k] = v; return; }
    if (TEXTO_CLAUDE.includes(k)) { e[k] = String(v).slice(0, 80); return; }
    if (k === 'fundo') { e[k] = !!v; return; }
    const n = +v; if (isFinite(n) && n >= 0 && n <= 6000) e[k] = Math.round(n);
  });
  return mod(x.tipo, e);
}
function importarPedido(d) {
  const p = novoProjeto(String(d.nome || 'Projeto do Claude').slice(0, 80));
  p.cliente = String(d.cliente || '').slice(0, 80);
  const ambs = Array.isArray(d.ambientes) && d.ambientes.length ? d.ambientes : [{nome:'Ambiente 1', modulos:d.modulos || []}];
  let ign = 0;
  p.ambientes = ambs.slice(0, 20).map((a, i) => {
    const n = novoAmbiente(String((a && a.nome) || `Ambiente ${i + 1}`).slice(0, 60));
    (Array.isArray(a && a.modulos) ? a.modulos : []).slice(0, 200).forEach(x => { const m = modDoClaude(x); if (m) n.modulos.push(m); else ign++; });
    return n;
  });
  p.ambAtual = p.ambientes[0].id;
  p.dicasClaude = (Array.isArray(d.dicas) ? d.dicas : []).slice(0, 20).map(t => String(t).slice(0, 500));
  db.projetos.push(p);
  return {p, ign};
}
/* conta: projetos salvos na conta do Claude de cada pessoa (data/users/<id>/conta) */
var nuvemT = null;
function agendarNuvem() { try { if (!CL.db || !CL.uid || CL.carregando) return; } catch (e) { return; } clearTimeout(nuvemT); nuvemT = setTimeout(enviarNuvem, 2500); }
async function enviarNuvem() {
  if (!CL.db || !CL.uid) return;
  const json = JSON.stringify({...db, projetos:db.projetos.map(p => ({...p, thumb:null}))});
  if (json.length > 240000) { if (CL.nuvem !== 'cheio') { CL.nuvem = 'cheio'; toast('Projetos grandes demais para salvar na conta; ficam só neste aparelho'); } return; }
  try { await CL.db.doc(`data/users/${CL.uid}/conta`).set({estado:json, salvoEm:db.salvoEm || Date.now()}); if (CL.nuvem !== 'ok') { CL.nuvem = 'ok'; if (vista === 'inicio') renderInicio(); } }
  catch (e) { CL.nuvem = 'erro'; }
}
async function carregarNuvem() {
  CL.carregando = true;
  try {
    const snap = await CL.db.doc(`data/users/${CL.uid}/conta`).get();
    const d = snap.exists ? snap.data() : null;
    if (d && d.estado && (+d.salvoEm || 0) > (db.salvoEm || 0)) {
      const novo = JSON.parse(d.estado), thumbs = Object.fromEntries(db.projetos.map(p => [p.id, p.thumb]));
      novo.cfg = Object.assign({}, CFG_PADRAO, novo.cfg);
      novo.projetos = (novo.projetos || []).map(p => ({...p, thumb:thumbs[p.id] || null}));
      if (!novo.projetos.length) novo.projetos = db.projetos;
      if (!novo.projetos.find(p => p.id === novo.atual)) novo.atual = novo.projetos[0].id;
      db = novo; cache = null;
      try { localStorage.setItem(LS, JSON.stringify(db)); } catch (e) {}
      CL.nuvem = 'ok'; irPara('inicio'); toast('Projetos carregados da sua conta');
    } else { CL.carregando = false; await enviarNuvem(); }
  } catch (e) { CL.nuvem = 'erro'; }
  CL.carregando = false;
}
/* fora do claude.ai (site próprio): cada pessoa conecta o Claude com a própria chave da API */
const CHAVE_LS = 'corte-exato-claude-chave', MODELO_LS = 'corte-exato-claude-modelo';
function chaveApi() { try { return localStorage.getItem(CHAVE_LS) || ''; } catch (e) { return ''; } }
function modeloApi() { try { return localStorage.getItem(MODELO_LS) || 'claude-sonnet-5-5'; } catch (e) { return 'claude-sonnet-5-5'; } }
const temClaude = () => !!CL.sample || (!window.claude && !!chaveApi());
async function chamarClaude(input, tools, onText, signal) {
  if (CL.sample) return CL.sample(input, {cache:false, signal, modelTier:'default', tools, onText});
  const msgs = input.map(m => ({role:m.role, content:m.content}));
  const apiTools = (tools || []).map(t => ({name:t.name, description:t.description, input_schema:t.inputSchema || {type:'object', properties:{}}}));
  let texto = '';
  for (let rodada = 0; rodada < 8; rodada++) {
    const resp = await fetch('https://api.anthropic.com/v1/messages', {method:'POST', signal,
      headers:{'content-type':'application/json', 'x-api-key':chaveApi(), 'anthropic-version':'2023-06-01', 'anthropic-dangerous-direct-browser-access':'true'},
      body:JSON.stringify({model:modeloApi(), max_tokens:2048, messages:msgs, ...(apiTools.length ? {tools:apiTools} : {})})});
    if (!resp.ok) {
      const msg = resp.status === 401 ? 'A chave da API não foi aceita. Confira em Claude > Desconectar e conecte de novo.' : resp.status === 429 ? 'Limite da sua conta da API atingido. Espere um pouco.' : resp.status === 400 ? 'A API recusou o pedido (confira o modelo e os créditos da sua conta).' : `Erro da API (${resp.status}).`;
      const e = new Error(msg); e.text = msg; e.code = resp.status === 429 ? 'rate_limited' : 'api'; throw e;
    }
    const data = await resp.json(), blocos = data.content || [];
    const t = blocos.filter(b => b.type === 'text').map(b => b.text).join('\n');
    if (t) { texto += (texto ? '\n' : '') + t; if (onText) onText({text:texto}); }
    const usos = blocos.filter(b => b.type === 'tool_use');
    if (data.stop_reason !== 'tool_use' || !usos.length) break;
    msgs.push({role:'assistant', content:blocos});
    msgs.push({role:'user', content:usos.map(u => {
      const tool = (tools || []).find(x => x.name === u.name);
      try { return {type:'tool_result', tool_use_id:u.id, content:JSON.stringify(tool ? tool.execute(u.input) ?? {} : {erro:'ferramenta desconhecida'})}; }
      catch (err) { return {type:'tool_result', tool_use_id:u.id, content:String((err && err.message) || err), is_error:true}; }
    })});
  }
  return {text:texto};
}

/* ---------- visão 3D da peça (aberta pelo QR code da etiqueta) ---------- */
const PV3 = {R:null, cam:{theta:-0.65, phi:1.05, r:0, manual:false}, ex:0, portas:true, solido:false, so:false, med:true, det:false, info:null, nos:[], alvos:[], mats:null};
function lerHashPeca() {
  const h = (location.hash || '').replace(/^#/, ''); let mm = h.match(/^peca-([a-z0-9]+)-([a-z0-9]+)-(\d+)-(\d+)-(\d+)-(\d+)$/i);
  if (mm) return {pid:mm[1], mid:mm[2], c:+mm[3], l:+mm[4], esp:+mm[5], n:+mm[6]};
  mm = h.match(/^pecad-(\d+)-(\d+)-(\d+)-(\d+)-([A-Za-z0-9]+)$/);
  if (!mm) return null;
  try { const d = JSON.parse(b62Dec(mm[5])); if (!d || !d.t) return null; return {pid:d.i?.[0], mid:d.i?.[1], c:+mm[2], l:+mm[3], esp:+mm[4], n:+mm[1], dados:d}; } catch (e) { return null; }
}
function abrirPecaDoHash() { const h = lerHashPeca(); if (h) abrirVisaoPeca(h); }
function abrirVisaoPeca(h) {
  Object.assign(PV3, {info:h, ex:0, portas:true, solido:false, so:false, med:true, det:false}); PV3.cam = {theta:-0.65, phi:1.05, r:0, manual:false};
  let ov = $('#pv3'); if (!ov) { ov = document.createElement('div'); ov.id = 'pv3'; ov.className = 'pv3'; document.body.appendChild(ov); }
  ov.hidden = false; desenharVisaoPeca();
}
function fecharVisaoPeca() { const ov = $('#pv3'); if (ov) ov.hidden = true; if (lerHashPeca()) history.replaceState(null, '', location.pathname + location.search); }
const emCtxPV3 = fn => PV3.ctx ? comDbNeutro(PV3.ctx.c, PV3.ctx.k, fn) : fn();
const IC_PV3 = {
  med:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.4"/></svg>',
  so:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="1.5" stroke-dasharray="3 2.5"/><rect x="7" y="7" width="10" height="10" rx="1" fill="currentColor"/></svg>',
  portas:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M5 21V4l9-2v19M14 21h6M5 21h9"/><path d="M14 5h5v16" /><circle cx="11" cy="12.5" r=".9" fill="currentColor"/></svg>',
  solido:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/></svg>',
  reset:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4v4.5h4.5"/></svg>'
};
function desenharVisaoPeca() {
  const ov = $('#pv3'), h = PV3.info; if (!ov || !h) return;
  let p = db.projetos.find(x => x.id === h.pid), a = p && p.ambientes.find(x => x.modulos.some(mm => mm.id === h.mid)), m = a && a.modulos.find(x => x.id === h.mid);
  PV3.ctx = null;
  if (!m && h.dados) { // não é a conta do projeto: remonta o móvel a partir dos dados do QR
    const d = h.dados; PV3.ctx = {c:d.c || {}, k:d.k ? {[d.t]:d.k} : {}}; p = a = null;
    try { m = emCtxPV3(() => Object.assign(mod(d.t, {}), d.m || {})); } catch (e) { m = null; PV3.ctx = null; }
  }
  let nomePeca = 'Peça', mat = '', iguais = 1;
  if (m) { try { const pcs = emCtxPV3(() => gerarModulo(m, db.cfg).pecas); const pc = pcs.find(x => Math.abs(Math.max(x.c, x.l) - Math.max(h.c, h.l)) < 2 && Math.abs(Math.min(x.c, x.l) - Math.min(h.c, h.l)) < 2 && (!h.esp || espDe(x.mat) === h.esp)); if (pc) { nomePeca = pc.nome; mat = pc.mat; iguais = pc.q; } } catch (e) {} }
  const grupo = /gaveta/i.test(nomePeca) && !/frente/i.test(nomePeca) ? 'Gavetas' : /porta|frente/i.test(nomePeca) ? 'Frentes' : 'Estrutura';
  const dims = `${fmtN(Math.max(h.c, h.l))} x ${fmtN(Math.min(h.c, h.l))}${h.esp ? ' x ' + h.esp : ''}`;
  const bt = (k, rot) => `<button class="pv3-bt" data-pv="${k}" aria-pressed="${k === 'reset' ? 'false' : String(!!({med:PV3.med, so:PV3.so, portas:PV3.portas, solido:PV3.solido})[k])}" aria-label="${rot[0]}" title="${rot[1]}">${IC_PV3[k]}<span>${rot[0]}</span></button>`;
  ov.innerHTML = m ? `<header class="pv3-cab"><button class="pv3-voltar" id="pv3X">← Voltar</button><b class="pv3-mod">${esc(m.nome)}</b>${p ? '<button class="pv3-abrir" id="pv3Ab">Abrir módulo</button>' : ''}</header>
    <button class="pv3-linha" id="pv3Det" aria-expanded="${PV3.det}"><span class="pv3-id"><b>#${h.n ? String(h.n).padStart(2, '0') : '?'} - ${esc(nomePeca)}</b> | ${grupo} | <span class="pv3-dim">${dims}</span></span><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg></button>
    <div class="pv3-det" id="pv3DetCorpo" ${PV3.det ? '' : 'hidden'}><span>${esc(String(mat))}</span>${iguais > 1 ? `<span>${iguais} peças iguais neste módulo</span>` : ''}${p ? `<span>${esc(a.nome)} · ${esc(p.nome)}</span>` : ''}</div>
    <div class="pv3-palco" id="pv3Palco"><div class="pv3-med" id="pv3Med" hidden></div></div>
    <div class="pv3-bts">${bt('med', ['Medida', 'Mostrar a medida da peça'])}${bt('so', ['Só a peça', 'Esconder o resto do móvel'])}${bt('portas', ['Portas', 'Mostrar ou esconder portas e frentes'])}${bt('solido', ['Sólido', 'Alternar entre móvel transparente e sólido'])}${bt('reset', ['Reiniciar', 'Voltar o ângulo, a explosão e as opções'])}</div>
    <div class="pv3-ex"><label for="pv3Exp">Explosão</label><input type="range" id="pv3Exp" min="0" max="100" step="1" value="${Math.round(PV3.ex * 100)}"></div>`
    : `<header class="pv3-cab"><button class="pv3-voltar" id="pv3X">← Voltar</button><b class="pv3-mod">Peça da etiqueta</b></header><div class="pv3-vazio"><p><b>Não achei este projeto nesta conta.</b></p><p>O QR code abre a peça no projeto salvo na conta do Claude de quem fez o projeto. Entre com essa conta, ou peça para o marceneiro compartilhar o app com você.</p><button class="pv3-abrir" id="pv3Ok">Ir para o início</button></div>`;
  $('#pv3X').addEventListener('click', fecharVisaoPeca);
  $('#pv3Ok')?.addEventListener('click', fecharVisaoPeca);
  if (!m) return;
  $('#pv3Ab')?.addEventListener('click', () => { fecharVisaoPeca(); abrirProjeto(p.id); p.ambAtual = a.id; setTimeout(() => abrirEditor(m.id), 60); });
  $('#pv3Det').addEventListener('click', () => { PV3.det = !PV3.det; $('#pv3Det').setAttribute('aria-expanded', PV3.det); $('#pv3DetCorpo').hidden = !PV3.det; });
  $('#pv3Exp').addEventListener('input', e => { PV3.ex = +e.target.value / 100; aplicarExplosaoPV3(); desenharPV3(); });
  ov.querySelectorAll('[data-pv]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.pv;
    if (k === 'reset') { Object.assign(PV3, {ex:0, portas:true, solido:false, so:false, med:true}); PV3.cam = {theta:-0.65, phi:1.05, r:0, manual:false}; $('#pv3Exp').value = 0; montarVisaoPeca($('#pv3Palco'), m, h); }
    else { PV3[k] = !PV3[k]; if (k === 'portas') montarVisaoPeca($('#pv3Palco'), m, h); else { estilizarPV3(); desenharPV3(); } }
    ov.querySelectorAll('[data-pv]').forEach(x => { const q = x.dataset.pv; if (q !== 'reset') x.setAttribute('aria-pressed', String(!!PV3[q])); });
  }));
  montarVisaoPeca($('#pv3Palco'), m, h);
}
function montarVisaoPeca(palco, m, h) {
  if (typeof THREE === 'undefined' || !palco) return;
  if (!PV3.R) {
    const r = new THREE.WebGLRenderer({antialias:true}); r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.outputEncoding = THREE.sRGBEncoding;
    const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight(0xffffff, 0x8a8478, 0.75)); const d1 = new THREE.DirectionalLight(0xffffff, 0.7); d1.position.set(-3, 5, 4); sc.add(d1);
    PV3.R = {r, sc, cam:new THREE.PerspectiveCamera(32, 1, 0.01, 100), grupo:null, alvo:new THREE.Vector3(), raio:1};
    const el = r.domElement; el.className = 'pv3-cv'; let ult = null; const pts = new Map(); let d0 = 0, r0 = 0;
    el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); ult = [e.clientX, e.clientY]; if (pts.size === 2) { const [a, b] = [...pts.values()]; d0 = Math.hypot(a[0] - b[0], a[1] - b[1]); r0 = PV3.cam.r; } });
    el.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, b] = [...pts.values()]; PV3.cam.manual = true; PV3.cam.r = clamp(r0 * d0 / (Math.hypot(a[0] - b[0], a[1] - b[1]) || 1), PV3.R.raio * 0.5, PV3.R.raio * 10); } else if (ult) { PV3.cam.theta -= (e.clientX - ult[0]) * 0.01; PV3.cam.phi = clamp(PV3.cam.phi - (e.clientY - ult[1]) * 0.008, 0.12, 1.57); ult = [e.clientX, e.clientY]; } desenharPV3(); });
    const solta = e => { pts.delete(e.pointerId); if (!pts.size) ult = null; }; el.addEventListener('pointerup', solta); el.addEventListener('pointercancel', solta);
    el.addEventListener('wheel', e => { e.preventDefault(); PV3.cam.manual = true; PV3.cam.r = clamp(PV3.cam.r * Math.exp(e.deltaY * 0.0012), PV3.R.raio * 0.5, PV3.R.raio * 10); desenharPV3(); }, {passive:false});
    el.addEventListener('dblclick', () => { PV3.cam = {theta:-0.65, phi:1.05, r:0, manual:false}; desenharPV3(); });
    window.addEventListener('resize', desenharPV3);
  }
  if (!PV3.mats) PV3.mats = {
    fant:new THREE.MeshStandardMaterial({color:0x8fb4e8, transparent:true, opacity:0.1, roughness:0.9, depthWrite:false, side:THREE.DoubleSide}),
    solido:new THREE.MeshStandardMaterial({color:0xe3dccb, roughness:0.85}),
    alvo:new THREE.MeshStandardMaterial({color:0xe5372d, emissive:0x5a0a06, emissiveIntensity:0.6, roughness:0.6, transparent:true, opacity:0.62}),
    lnClara:new THREE.LineBasicMaterial({color:0xd6e4f7, transparent:true, opacity:0.6}),
    lnEscura:new THREE.LineBasicMaterial({color:0x4a5258, transparent:true, opacity:0.55}),
    lnAlvo:new THREE.LineBasicMaterial({color:0xff3b30})
  };
  const R = PV3.R; palco.prepend(R.r.domElement);
  if (R.grupo) { R.sc.remove(R.grupo); limparGrupo(R.grupo); R.grupo = null; }
  PV3.nos = []; PV3.alvos = [];
  palco.querySelector('.pv3-aviso')?.remove();
  const mp = mostrarPortas; mostrarPortas = PV3.portas; let g = null; try { g = emCtxPV3(() => moduloMesh(m, db.cfg)); } finally { mostrarPortas = mp; }
  if (!g) { palco.insertAdjacentHTML('beforeend', '<p class="pv3-aviso">Este item não tem 3D.</p>'); return; }
  const raiz = new THREE.Group(); raiz.scale.setScalar(0.001); raiz.add(g); R.sc.add(raiz); R.grupo = raiz; raiz.updateMatrixWorld(true);
  // contorno próprio em todas as peças (as originais ficam de fora): dá o aspecto de aramado
  const velhas = []; raiz.traverse(n => { if (n.isLineSegments) velhas.push(n); }); velhas.forEach(n => { n.parent.remove(n); n.geometry.dispose(); });
  const caixas = []; raiz.traverse(n => { if (n.isMesh && n.geometry?.parameters?.width != null) caixas.push(n); });
  // acha a(s) peça(s) com as medidas da etiqueta
  const alvo = [Math.min(h.c, h.l), Math.max(h.c, h.l)], cands = [];
  caixas.forEach(n => { const gp = n.geometry.parameters, d = [gp.width * Math.abs(n.scale.x), gp.height * Math.abs(n.scale.y), gp.depth * Math.abs(n.scale.z)].sort((a, b) => a - b); if (d[0] > 40) return; const nota = Math.abs(d[1] - alvo[0]) + Math.abs(d[2] - alvo[1]) + (h.esp ? Math.abs(d[0] - h.esp) * 2 : 0); cands.push({n, nota}); });
  cands.sort((a, b) => a.nota - b.nota);
  const melhor = cands[0], lim = melhor ? Math.max(45, 0.12 * (alvo[0] + alvo[1])) : 0, achados = melhor && melhor.nota <= lim ? cands.filter(c => c.nota <= melhor.nota + 6).map(c => c.n) : [];
  PV3.alvos = achados;
  raiz.traverse(n => { if (n.isMesh) PV3.nos.push({n, tipo:'mesh', alvo:achados.includes(n)}); });
  caixas.forEach(n => { const ln = new THREE.LineSegments(new THREE.EdgesGeometry(n.geometry), PV3.mats.lnClara); ln.position.copy(n.position); ln.rotation.copy(n.rotation); ln.scale.copy(n.scale); n.parent.add(ln); PV3.nos.push({n:ln, tipo:'linha', alvo:achados.includes(n)}); });
  const bx = new THREE.Box3().setFromObject(raiz), c = bx.getCenter(new THREE.Vector3()), sz = bx.getSize(new THREE.Vector3());
  raiz.position.set(-c.x, -bx.min.y, -c.z); raiz.updateMatrixWorld(true);
  R.alvo.set(0, sz.y / 2, 0); R.raio = Math.max(sz.length() / 2, 0.05);
  // explosão: cada peça se afasta do centro do móvel
  const c0 = new THREE.Vector3(0, sz.y / 2, 0);
  PV3.nos.forEach(o => { const cc = new THREE.Box3().setFromObject(o.n).getCenter(new THREE.Vector3()); o.d = cc.sub(c0).multiplyScalar(0.6); o.p0 = o.n.getWorldPosition(new THREE.Vector3()); });
  estilizarPV3(); aplicarExplosaoPV3();
  if (!achados.length) palco.insertAdjacentHTML('beforeend', '<p class="pv3-aviso">Não consegui marcar esta peça no 3D (é interna ou de formato especial). Confira pelo nome e pela medida.</p>');
  requestAnimationFrame(desenharPV3);
}
function estilizarPV3() {
  const R = PV3.R, M = PV3.mats; if (!R || !M) return;
  const claro = PV3.solido, temAlvo = PV3.alvos.length > 0;
  R.sc.background = new THREE.Color(claro ? '#e9ecea' : '#030716');
  M.alvo.opacity = claro ? 1 : 0.62; M.alvo.needsUpdate = true;
  PV3.nos.forEach(o => {
    o.n.visible = !PV3.so || o.alvo || !temAlvo;
    if (o.tipo === 'mesh') o.n.material = o.alvo ? M.alvo : (claro ? M.solido : M.fant);
    else o.n.material = o.alvo ? M.lnAlvo : (claro ? M.lnEscura : M.lnClara);
  });
}
function aplicarExplosaoPV3() {
  const R = PV3.R; if (!R || !R.grupo) return;
  PV3.nos.forEach(o => { const w = o.p0.clone().addScaledVector(o.d, PV3.ex); o.n.position.copy(o.n.parent.worldToLocal(w)); });
  R.grupo.updateMatrixWorld(true);
}
function desenharPV3() {
  const R = PV3.R; if (!R) return; const el = R.r.domElement, pal = el.parentElement; if (!pal || $('#pv3')?.hidden) return;
  const w = pal.clientWidth, hh = pal.clientHeight; if (!w || !hh) return;
  R.r.setSize(w, hh, false); R.cam.aspect = w / hh;
  if (!PV3.cam.manual) { // enquadra o móvel inteiro (e a explosão) na largura e na altura da tela
    const v = R.cam.fov * Math.PI / 180, hf = 2 * Math.atan(Math.tan(v / 2) * Math.max(w / hh, 0.3)), f = Math.min(v, hf);
    PV3.cam.r = R.raio * (1 + 0.6 * PV3.ex) / Math.sin(f / 2) * 1.12;
  }
  const o = PV3.cam, t = R.alvo; R.cam.position.set(t.x + o.r * Math.sin(o.phi) * Math.sin(o.theta), t.y + o.r * Math.cos(o.phi), t.z + o.r * Math.sin(o.phi) * Math.cos(o.theta));
  R.cam.near = o.r / 100; R.cam.far = o.r * 10; R.cam.lookAt(t); R.cam.updateProjectionMatrix(); R.cam.updateMatrixWorld(true); R.r.render(R.sc, R.cam);
  const lb = pal.querySelector('#pv3Med');
  if (lb) {
    const al = PV3.alvos[0];
    if (PV3.med && al && al.visible) {
      const p = new THREE.Box3().setFromObject(al).getCenter(new THREE.Vector3()).project(R.cam), inf = PV3.info;
      lb.textContent = `${fmtN(Math.max(inf.c, inf.l))} × ${fmtN(Math.min(inf.c, inf.l))}${inf.esp ? ' × ' + inf.esp : ''} mm`;
      lb.style.left = ((p.x * 0.5 + 0.5) * w) + 'px'; lb.style.top = ((-p.y * 0.5 + 0.5) * hh) + 'px'; lb.hidden = p.z > 1;
    } else lb.hidden = true;
  }
}
window.addEventListener('hashchange', abrirPecaDoHash);
async function iniciarClaude() {
  $('#btnClaude').hidden = false;
  if (!window.claude || typeof window.claude.use !== 'function') { if (vista === 'proj') renderTudo(); abrirPecaDoHash(); return; }
  try {
    const [cdb, u, smp] = await Promise.all([window.claude.use('db'), window.claude.use('user'), window.claude.use('sample')]);
    CL.sample = smp || null;
    if (cdb && u) {
      const id = await u.id();
      if (id) {
        CL.db = cdb; CL.uid = id;
        await carregarNuvem();
        db.claudeImportados = db.claudeImportados || [];
        cdb.collection(`data/users/${id}/claude/pedidos`).onSnapshot(snap => {
          CL.pend = snap.docs.filter(d => d.exists && !(d.data() || {}).importado && !db.claudeImportados.includes(d.id)).map(d => ({...d.data(), id:d.id}));
          if (vista === 'inicio') renderInicio();
        }, () => {});
      }
    }
    if (vista === 'proj') renderTudo();
  } catch (e) {}
  abrirPecaDoHash();
}
async function abrirPedido(id) {
  const pd = CL.pend.find(x => x.id === id); if (!pd) return;
  const {p, ign} = importarPedido(pd);
  db.claudeImportados = [...(db.claudeImportados || []), id].slice(-200);
  CL.pend = CL.pend.filter(x => x.id !== id); salvar();
  try { await CL.db.collection(`data/users/${CL.uid}/claude/pedidos`).doc(id).update({importado:true, importadoEm:Date.now(), projetoId:p.id}); } catch (e) {}
  abrirProjeto(p.id);
  toast(ign ? `Projeto aberto; ${plural(ign, 'módulo')} de tipo desconhecido ficou de fora` : 'Projeto montado pelo Claude');
}
function htmlClaudeProjeto(p, a) {
  const dicas = p.dicasClaude && p.dicasClaude.length ? `<div class="dicas-cl"><b>Dicas do Claude</b><ul>${p.dicasClaude.map(d => `<li>${esc(d)}</li>`).join('')}</ul><button class="btn sec peq" id="clLimpar">Limpar dicas</button></div>` : '';
  return `<div class="card claude-box" style="margin-top:16px;display:flex;align-items:center;gap:12px;flex-wrap:wrap">
    <span class="pcl-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/></svg></span>
    <div style="flex:1;min-width:200px"><b>Claude no Corte Exato</b><div class="muted small">Peça móveis, mudanças de medidas, revisão do projeto e dicas.</div></div>
    <button class="btn" id="clAbrir">Abrir o Claude</button>${dicas ? `<div style="flex-basis:100%">${dicas}</div>` : ''}</div>`;
}
function ligarClaudeProjeto(p, a) {
  $('#clLimpar')?.addEventListener('click', () => { p.dicasClaude = []; mudou(); });
  $('#clAbrir')?.addEventListener('click', abrirPainelCl);
}

/* ---------- suplemento: painel do Claude ---------- */
const PCL = {ocupado:false, ctl:null, msgs:[], projId:null};
const SUGESTOES_CL = ['Monte uma cozinha de 3 m com balcão, aéreos e torre quente', 'Revise este projeto e aponte problemas', 'Como gastar menos chapas neste projeto?', 'Mude todos os aéreos para Freijó'];
function chatDoProjeto() {
  const p = vista === 'proj' ? projAtual() : null;
  if (p) { p.chatClaude = p.chatClaude || []; return p.chatClaude; }
  return PCL.msgs;
}
function abrirPainelCl() { if (!CE.libera('O Claude dentro do app')) return; $('#painelCl').hidden = false; renderPainelCl(); setTimeout(() => $('#pclTexto')?.focus(), 60); }
function fecharPainelCl() { $('#painelCl').hidden = true; if (PCL.ctl) PCL.ctl.abort(); }
function htmlConectarCl() {
  if (window.claude) return `<div class="pcl-msg cl">Para usar o Claude aqui, entre na sua conta do claude.ai (o mesmo login e senha que você usa no Claude) e abra o Corte Exato de novo. Na primeira vez, aceite a permissão para a página usar o Claude.</div>`;
  return `<div class="pcl-msg cl">Conecte o seu Claude para montar móveis por texto.<br><br>1. Entre em console.anthropic.com com o seu login e senha.<br>2. Vá em API Keys e crie uma chave.<br>3. Cole a chave abaixo.<br><br>A chave fica guardada só neste navegador e o uso é cobrado na sua conta da Anthropic.</div>
    <label class="f"><span>Chave da API do Claude</span><input class="in" id="pclChave" type="password" autocomplete="off" placeholder="sk-ant-..."></label>
    <label class="f"><span>Modelo</span><input class="in" id="pclModelo" value="${esc(modeloApi())}"></label>
    <button class="btn blk" id="pclConectar">Conectar meu Claude</button>`;
}
function renderPainelCl(streamText) {
  if ($('#painelCl').hidden) return;
  const p = vista === 'proj' ? projAtual() : null, msgs = chatDoProjeto();
  const conectado = temClaude();
  $('.pcl-entrada').style.display = conectado ? '' : 'none';
  if (!conectado) {
    $('#pclSub').textContent = 'Conecte a sua conta';
    $('#pclMsgs').innerHTML = htmlConectarCl();
    $('#pclConectar')?.addEventListener('click', () => {
      const k = ($('#pclChave').value || '').trim(), mo = ($('#pclModelo').value || '').trim();
      if (!k) { $('#pclChave').focus(); return; }
      try { localStorage.setItem(CHAVE_LS, k); if (mo) localStorage.setItem(MODELO_LS, mo); } catch (e) {}
      toast('Claude conectado'); renderPainelCl(); renderTudo();
    });
    return;
  }
  $('#pclSub').textContent = p ? `Projeto: ${p.nome || 'Sem nome'}` : 'Sem projeto aberto: o Claude cria um novo';
  const el = $('#pclMsgs');
  el.innerHTML = (msgs.length ? '' : `<div class="pcl-msg cl">Olá! Sou o Claude, aqui dentro do Corte Exato. Descreva o móvel com as medidas que eu monto os módulos, ajusto o que você pedir e dou dicas de medidas, ferragens e aproveitamento de chapa.</div><div class="pcl-sug">${SUGESTOES_CL.map(t => `<button data-sug="${esc(t)}">${esc(t)}</button>`).join('')}</div>`)
    + msgs.map((m, i) => m.role === 'acao' ? `<div class="pcl-acao">${esc(m.content)}</div>` : `<div class="pcl-msg ${m.role === 'user' ? 'eu' : 'cl'}">${esc(m.content)}${m.desfazer && p ? `<div class="acoes-cl"><button class="btn sec peq" data-desfazer="${i}">Desfazer estas mudanças</button></div>` : ''}</div>`).join('')
    + (PCL.ocupado ? `<div class="pcl-msg cl" id="pclStream">${esc(streamText || 'Pensando…')}</div>` : '')
    + (!CL.sample && chaveApi() ? '<div class="pcl-acao">Conectado com a sua chave da API · <button class="btn sec peq" id="pclDesc" style="min-height:30px">Desconectar</button></div>' : '');
  el.scrollTop = el.scrollHeight;
  el.querySelectorAll('[data-sug]').forEach(b => b.addEventListener('click', () => { $('#pclTexto').value = b.dataset.sug; enviarCl(); }));
  el.querySelectorAll('[data-desfazer]').forEach(b => b.addEventListener('click', () => {
    const m = msgs[+b.dataset.desfazer]; if (!m || !m.desfazer || !p) return;
    const antes = JSON.parse(m.desfazer); p.ambientes = antes.ambientes; p.ambAtual = antes.ambAtual; delete m.desfazer;
    msgs.push({role:'acao', content:'Mudanças desfeitas.'}); mudou(); renderPainelCl(); toast('Mudanças do Claude desfeitas');
  }));
  $('#pclEnviar').disabled = PCL.ocupado;
  $('#pclDesc')?.addEventListener('click', () => { try { localStorage.removeItem(CHAVE_LS); } catch (e) {} toast('Claude desconectado deste navegador'); renderPainelCl(); });
}
function estadoProjetoCl(p) {
  const c = calcular();
  return p.ambientes.map(a => `Ambiente "${a.nome}":\n` + (a.modulos.map(m => `  - id ${m.id} | ${m.nome} | tipo ${m.tipo} | ${resumoCampos(m.tipo, m)} | ${detalhesMod(m)} | caixa ${m.cor}, frente ${m.corFrente}${m.pos === 'parede' ? `, parede a ${m.elev} mm do chão` : ''}`).join('\n') || '  (vazio)')).join('\n')
    + `\nTotais: ${plural(c.nChapas, 'chapa')} de MDF, valor da proposta ${fmtR(c.orc.total)}.` + (c.avisos.length ? `\nAvisos do app: ${c.avisos.slice(0, 12).join(' | ')}` : '');
}
function instrucoesCl(p) {
  return `Você é o Claude trabalhando como suplemento dentro do Corte Exato Projetos, app brasileiro de marcenaria planejada em MDF (projeto, 3D, lista de peças, plano de corte e orçamento). Fale em português do Brasil, de forma curta e prática, como um marceneiro experiente.

Você altera o projeto SOMENTE pelas ferramentas: adicionar_modulos, alterar_modulo, remover_modulo, criar_ambiente. Depois de usar as ferramentas, diga em poucas frases o que fez e, quando útil, até 3 dicas. Se faltar uma medida essencial, use a usual e diga qual usou. Para perguntas e revisões, responda sem alterar nada, a não ser que peçam.

Catálogo de módulos (tipo | nome | categoria | medidas padrão em mm | descrição):
${catalogoClaude()}

Campos dos módulos (mm inteiros): L largura, A altura, P profundidade. Canto em L e mesa em L: L = lado na parede, L2 = lado que sai da parede. Portas e peças avulsas: L = altura/comprimento, A = largura. Painéis: L = largura, A = altura. Opcionais: portas, gav, prat, gavInt, qtd, pos ("chao"/"parede"), elev (aéreo: chão até a base, em geral 1500 a 1650), cor e corFrente (${Object.keys(CORES).join(', ')}), tamp ("nenhum","esq","dir","ambos"), frente ("sobreposta"/"embutida"), nome. Torre: altInf, altForno, altMicro, infTipo ("porta"/"gav"); torre de geladeira: nichoSup. Quebre vãos grandes em módulos de até 1200 mm e portas de até 600 mm de largura. Medidas usuais: balcão 720 de altura e 550 a 600 de profundidade; aéreo 700 × 350; roupeiro 2200 a 2400 × 550 a 600.

${p ? `Projeto aberto: "${p.nome}" (cliente: ${p.cliente || 'não informado'}). Estado atual:\n${estadoProjetoCl(p)}` : 'Nenhum projeto aberto: se for montar móveis, eles vão para um projeto novo.'}`;
}
function ferramentasCl(log) {
  const proj = () => {
    if (vista !== 'proj') { const np = novoProjeto('Projeto do Claude'); db.projetos.push(np); np.chatClaude = PCL.msgs; PCL.msgs = []; db.atual = np.id; cache = null; abaAtual = 'projeto'; vista = 'proj'; document.body.classList.add('em-projeto'); }
    return projAtual();
  };
  const ambDe = (p, nome) => { if (!nome) return ambAtual(); let a = p.ambientes.find(x => x.nome.toLowerCase() === String(nome).toLowerCase()); if (!a) { if (p.ambientes.length === 1 && !p.ambientes[0].modulos.length) { p.ambientes[0].nome = String(nome).slice(0, 60); a = p.ambientes[0]; } else { a = novoAmbiente(String(nome).slice(0, 60)); p.ambientes.push(a); } } p.ambAtual = a.id; return a; };
  const achar = id => { const p = projAtual(); for (const a of p.ambientes) { const i = a.modulos.findIndex(m => m.id === id); if (i >= 0) return {a, i, m:a.modulos[i]}; } return null; };
  return [
    {name:'adicionar_modulos', description:'Adiciona módulos do catálogo ao projeto. Use um item por módulo, com tipo (chave do catálogo) e as medidas.',
      inputSchema:{type:'object', properties:{ambiente:{type:'string', description:'Nome do ambiente (cria se não existir; vazio = ambiente atual)'}, modulos:{type:'array', items:{type:'object', properties:{tipo:{type:'string'}, nome:{type:'string'}, L:{type:'number'}, A:{type:'number'}, P:{type:'number'}, L2:{type:'number'}, portas:{type:'number'}, gav:{type:'number'}, prat:{type:'number'}, qtd:{type:'number'}, pos:{type:'string'}, elev:{type:'number'}, cor:{type:'string'}, corFrente:{type:'string'}}, required:['tipo']}}}, required:['modulos']},
      execute:input => {
        const p = proj(), a = ambDe(p, input && input.ambiente), lista = Array.isArray(input && input.modulos) ? input.modulos.slice(0, 40) : [];
        const novos = [], ign = [];
        lista.forEach(x => { const m = modDoClaude(x); if (m) { a.modulos.push(m); novos.push(m); } else ign.push(x && x.tipo); });
        cache = null; log(`Adicionou ${plural(novos.length, 'módulo')} em ${a.nome}`);
        return {ambiente:a.nome, adicionados:novos.map(m => ({id:m.id, nome:m.nome, medidas:resumoCampos(m.tipo, m)})), ignorados:ign.length ? `tipos desconhecidos: ${ign.join(', ')}` : undefined};
      }},
    {name:'alterar_modulo', description:'Muda campos de um módulo existente, pelo id mostrado no estado do projeto.',
      inputSchema:{type:'object', properties:{id:{type:'string'}, campos:{type:'object', description:'Campos a mudar, ex.: {"L":900,"portas":2,"corFrente":"Freijó"}'}}, required:['id', 'campos']},
      execute:input => {
        const r = achar(input && input.id); if (!r) throw new Error('módulo não encontrado');
        const novo = modDoClaude({...r.m, ...(input.campos || {}), tipo:r.m.tipo});
        if (!novo) throw new Error('campos inválidos');
        r.a.modulos[r.i] = {...r.m, ...Object.fromEntries(CAMPOS_CLAUDE.filter(k => input.campos && input.campos[k] !== undefined).map(k => [k, novo[k]]))};
        if (input.campos && (input.campos.vaos !== undefined || input.campos.prat !== undefined)) delete r.a.modulos[r.i].div;
        cache = null; log(`Alterou ${r.m.nome}`);
        return {id:r.m.id, agora:resumoCampos(r.m.tipo, r.a.modulos[r.i]) + ', ' + detalhesMod(r.a.modulos[r.i])};
      }},
    {name:'remover_modulo', description:'Remove um módulo pelo id.', inputSchema:{type:'object', properties:{id:{type:'string'}}, required:['id']},
      execute:input => { const r = achar(input && input.id); if (!r) throw new Error('módulo não encontrado'); r.a.modulos.splice(r.i, 1); cache = null; log(`Removeu ${r.m.nome}`); return {removido:r.m.nome}; }},
    {name:'criar_ambiente', description:'Cria um ambiente novo (ex.: Cozinha, Quarto do casal) e o deixa ativo.', inputSchema:{type:'object', properties:{nome:{type:'string'}}, required:['nome']},
      execute:input => { const p = proj(), a = ambDe(p, (input && input.nome) || 'Ambiente'); cache = null; log(`Ambiente ${a.nome}`); return {ambiente:a.nome}; }},
  ];
}
async function enviarCl() {
  const txt = ($('#pclTexto').value || '').trim(); if (!txt || PCL.ocupado || !temClaude()) return;
  $('#pclTexto').value = '';
  let msgs = chatDoProjeto();
  const p0 = vista === 'proj' ? projAtual() : null;
  const antes = p0 ? JSON.stringify({ambientes:p0.ambientes, ambAtual:p0.ambAtual}) : null;
  msgs.push({role:'user', content:txt});
  PCL.ocupado = true; PCL.ctl = new AbortController(); renderPainelCl();
  const acoes = [];
  const log = t => { acoes.push(t); const st = $('#pclStream'); if (st && !st.dataset.txt) st.textContent = t + '…'; };
  const hist = msgs.filter(m => m.role === 'user' || m.role === 'assistant').slice(-12).map(m => ({role:m.role, content:m.content}));
  const input = [{role:'user', content:instrucoesCl(p0)}, {role:'assistant', content:'Entendido. Estou pronto para ajudar no projeto.'}, ...hist];
  try {
    const lim = CL.sample && CL.sample.limits ? await CL.sample.limits().catch(() => ({})) : {};
    const usaTools = lim.tools !== false;
    const r = await chamarClaude(input, usaTools ? ferramentasCl(log) : undefined,
      ({text}) => { const st = $('#pclStream'); if (st) { st.dataset.txt = '1'; st.textContent = text; $('#pclMsgs').scrollTop = 1e9; } }, PCL.ctl.signal);
    msgs = chatDoProjeto();
    if (acoes.length) msgs.push({role:'acao', content:acoes.join(' · ')});
    msgs.push({role:'assistant', content:(r && r.text || '').trim() || (acoes.length ? 'Pronto.' : 'Não consegui responder agora.'), ...(acoes.length && antes ? {desfazer:antes} : {})});
    if (msgs.length > 60) msgs.splice(0, msgs.length - 60);
  } catch (e) {
    msgs = chatDoProjeto();
    if (acoes.length) msgs.push({role:'acao', content:acoes.join(' · ')});
    msgs.push({role:'assistant', content:e && e.code === 'cancelled' ? 'Cancelado.' : e && e.code === 'rate_limited' ? 'Muitos pedidos seguidos. Espere um pouco e tente de novo.' : e && e.code === 'not_granted' ? 'A permissão para usar o Claude foi negada nesta página.' : (e && e.text) || 'Não consegui concluir agora. Tente de novo.', ...(acoes.length && antes ? {desfazer:antes} : {})});
  }
  PCL.ocupado = false; PCL.ctl = null;
  if (acoes.length) { mudou(); if (vista === 'proj') irPara('proj'); } else salvar();
  renderPainelCl();
}
$('#btnClaude').addEventListener('click', () => $('#painelCl').hidden ? abrirPainelCl() : fecharPainelCl());
$('#pclFechar').addEventListener('click', fecharPainelCl);
$('#pclEnviar').addEventListener('click', enviarCl);
$('#pclTexto').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); enviarCl(); } });
$('#pclLimpar').addEventListener('click', () => { const m = chatDoProjeto(); m.splice(0, m.length); salvar(); renderPainelCl(); });

/* ---------- downloads e avisos ---------- */
const dlP = (window.claude && typeof window.claude.use === 'function' ? window.claude.use('downloads') : Promise.resolve(null)).catch(() => null);
dlP.then(d => { if (!d) document.body.classList.add('sem-download'); });
async function baixar(nome, data) {
  const dl = await dlP;
  if (!dl) { toast('Salvar arquivos não está disponível nesta visualização'); return; }
  try { await dl.save({filename:nome, data}); toast('Arquivo pronto'); }
  catch (e) {
    if (e && e.code === 'declined') return;
    if (e && e.code === 'rate_limited') { toast('Aguarde a confirmação anterior e tente de novo'); return; }
    toast('Não foi possível salvar o arquivo');
  }
}
let toastT = null;
function toast(msg, desfazer) {
  const t = $('#toast'), a = $('#toastAcao');
  $('#toastTxt').textContent = msg; t.classList.add('on');
  a.hidden = !desfazer; a.onclick = desfazer ? () => { desfazer(); t.classList.remove('on'); } : null;
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), desfazer ? 5000 : 2600);
}

db.projetos.forEach(p => { if (!p.thumb && nModulos(p)) { const a = db.atual; db.atual = p.id; cache = null; atualizarThumb(); db.atual = a; } });
cache = null;
irPara('inicio');
iniciarClaude();
