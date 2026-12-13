# Corte Exato na Vercel

O site é estático, mas o login, o plano e o Mercado Pago precisam de um servidor. Aqui ele roda como função da Vercel
(`api/index.js`) e guarda os dados num **Redis da Upstash** (a Vercel não tem disco permanente, então o `db.json` não serve).

```
api/index.js   o servidor (login, plano, Mercado Pago, painel admin)
public/        o que qualquer visitante pode baixar (tela de login, estilos)
private/       app.js e o painel admin: só são entregues pela função, para quem estiver logado/for admin
vercel.json    liga tudo
```

## Passo a passo

1. **Coloque no GitHub.** Crie um repositório (pode ser privado) em github.com e envie o conteúdo desta pasta.
   Na página do repositório: *Add file > Upload files*, arraste tudo (as pastas `api`, `public`, `private` e os arquivos soltos).
2. **Importe na Vercel.** Em vercel.com: *Add New > Project*, escolha o repositório. Em *Framework Preset* deixe **Other**.
   Não precisa mexer em Build nem Output. Clique em *Deploy*. (O primeiro deploy vai mostrar erro ao abrir: falta o banco e as variáveis.)
3. **Crie o banco.** No projeto: aba **Storage** (ou *Marketplace*) > **Upstash Redis** > criar > *Connect to Project*.
   Isso cria sozinho as variáveis do banco.
4. **Cadastre as variáveis.** *Settings > Environment Variables*, conforme `.env.example`:
   `SESSION_SECRET` (texto longo e aleatório), `ADMIN_EMAIL` (seu e-mail), `MP_ACCESS_TOKEN` e, se já tiver domínio, `BASE_URL`.
5. **Redeploy.** Aba *Deployments* > o último > *Redeploy*. Variáveis só valem a partir de um novo deploy.
6. **Seu acesso de administrador.** Abra o site e **cadastre-se com o e-mail do `ADMIN_EMAIL`**. O botão *Admin* aparece no topo.
7. **Mercado Pago.** Em mercadopago.com.br/developers, na sua aplicação:
   - *Credenciais de produção*: copie o Access Token para `MP_ACCESS_TOKEN`.
   - *Webhooks*: URL `https://SEU-ENDERECO/api/mp/webhook`, evento **Pagamentos**. Copie a "assinatura secreta" para `MP_WEBHOOK_SECRET`.
   - Faça um novo deploy depois de mexer nas variáveis.
8. **Domínio próprio (opcional).** *Settings > Domains*. Depois ajuste `BASE_URL` para o domínio e refaça o webhook com o endereço novo.

### Testar antes de ligar o Mercado Pago
Defina `MODO_TESTE=1` e faça um deploy: o botão de assinar abre uma página que "aprova" um pagamento falso. **Volte `MODO_TESTE` para vazio antes de divulgar o site**, senão qualquer pessoa libera o plano de graça.

## Pontos de atenção
- **Plano da Vercel:** o plano gratuito (Hobby) é para uso pessoal e não comercial. Um site que cobra assinatura normalmente exige o plano Pro. Confira os termos atuais da Vercel antes de divulgar.
- **Dados:** ficam no Redis da Upstash. Cada requisição lê todos os usuários e pagamentos, o que atende bem de dezenas a poucos milhares de contas. Se o negócio crescer além disso, o próximo passo é trocar por um banco SQL (Neon/Postgres).
- **Cota da Upstash:** o plano gratuito tem limite mensal de comandos; acompanhe no painel deles.
- **Segurança:** as escritas são serializadas por uma trava no Redis (cadastros simultâneos não se perdem) e o limite de tentativas de login/cadastro também fica no Redis. O código do app (`app.js`) e o painel só saem do servidor para quem tem permissão.
- **Backup:** exporte a lista de usuários em CSV pelo painel de vez em quando.
- **Hospedagem comum:** o mesmo `api/index.js` também roda com `node` num servidor próprio (sem Redis ele usa `data/db.json`), como no pacote anterior.
