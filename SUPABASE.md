# Ligar a nuvem (Supabase)

Sem isto, o app próprio já funciona e guarda tudo no aparelho. Com isto, ganha login por e-mail, grupo (casal, família, turma), o time entre aparelhos diferentes e notificação com o app fechado. O plano gratuito do Supabase dá conta de um grupo pequeno.

## 1. Projeto e banco
1. Crie uma conta e um projeto em supabase.com.
2. Em **SQL Editor**, cole todo o `supabase/schema.sql` e rode.
3. Em **Authentication → URL Configuration**, coloque o endereço do app em *Site URL* (por exemplo `https://SEU-USUARIO.github.io/feelik-treinos/`).

## 2. Chaves de notificação (VAPID)
No terminal: `npx web-push generate-vapid-keys`. Guarde a pública e a privada.

## 3. Funções
Com a [CLI do Supabase](https://supabase.com/docs/guides/cli):
```
supabase link --project-ref SEU_PROJETO
supabase secrets set VAPID_PUBLIC_KEY=... VAPID_PRIVATE_KEY=... VAPID_SUBJECT=mailto:voce@exemplo.com CRON_SECRET=uma-senha-longa-qualquer
supabase functions deploy aviso-time
supabase functions deploy lembretes --no-verify-jwt
supabase functions deploy saude --no-verify-jwt
```

## 3b. Strava (opcional)
1. Em strava.com/settings/api, crie um aplicativo. Em **Authorization Callback Domain**, coloque `SEU_PROJETO.supabase.co`.
2. Guarde o *Client ID* e o *Client Secret* e rode:
```
supabase secrets set STRAVA_CLIENT_ID=... STRAVA_CLIENT_SECRET=...
supabase functions deploy strava
supabase functions deploy strava-retorno --no-verify-jwt
```
3. No app, cada pessoa toca em **Conectar o Strava** na aba Hoje. O app só lê as atividades.

O Strava começa liberando o aplicativo para 1 atleta (o dono). Para mais gente, peça o aumento de limite no mesmo painel do Strava.

## 3c. Apple Saúde (opcional)
Já vem com a função `saude`. Cada pessoa gera o código em Plano → Este app e monta o Atalho: veja [ATALHO-SAUDE.md](ATALHO-SAUDE.md).

## 4. Disparo dos lembretes a cada 5 minutos
Em **Database → Extensions**, ligue `pg_cron` e `pg_net`. Depois, no SQL Editor (troque os dois valores):
```sql
select cron.schedule('feelik-lembretes', '*/5 * * * *', $$
  select net.http_post(
    url := 'https://SEU_PROJETO.supabase.co/functions/v1/lembretes',
    headers := '{"x-cron-secret":"A_MESMA_SENHA_DO_CRON_SECRET"}'::jsonb
  )
$$);
```

## 5. config.js
Em **Project Settings → API**, copie a URL e a chave `anon` (ela é pública por natureza; a segurança vem das regras do `schema.sql`):
```js
window.FEELIK_CONFIG={
  supabaseUrl:'https://SEU_PROJETO.supabase.co',
  supabaseAnonKey:'eyJ...',
  vapidPublicKey:'a chave pública do passo 2',
  semExemplos:true
};
```
Nunca coloque a chave privada VAPID nem a `service_role` no `config.js`.

## No celular
- **Android (Chrome):** abra o endereço, toque em *Instalar*, entre com o e-mail e ative as notificações em Plano → Este app.
- **iPhone (iOS 16.4 ou mais novo):** no Safari, *Compartilhar → Adicionar à Tela de Início*. Abra pelo ícone e ative as notificações por lá. Fora do ícone, o iPhone não deixa o site notificar.
