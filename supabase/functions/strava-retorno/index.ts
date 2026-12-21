// feelik treinos: o Strava volta para cá depois do login. Troca o código pelos tokens e manda a pessoa de volta ao app.
// Publicar com --no-verify-jwt (quem chama é o navegador, vindo do Strava).
import { createClient } from "npm:@supabase/supabase-js@2.49.1";

Deno.serve(async (req) => {
  const q = new URL(req.url).searchParams;
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const estado = q.get("state") ?? "";
  const { data: e } = await admin.from("oauth_estados").select("*").eq("estado", estado).maybeSingle();
  if (!e) return new Response("Link vencido. Volte ao app e toque em Conectar o Strava de novo.", { status: 400 });
  await admin.from("oauth_estados").delete().eq("estado", estado);
  const volta = (r: string) => { const u = new URL(e.voltar); u.searchParams.set("strava", r); return Response.redirect(u.toString(), 302); };
  if (Date.now() - new Date(e.criado).getTime() > 15 * 60e3) return volta("vencido");
  const codigo = q.get("code");
  if (q.get("error") || !codigo) return volta("cancelado");
  if (!(q.get("scope") ?? "").includes("activity:read")) return volta("sem_permissao");
  const r = await fetch("https://www.strava.com/oauth/token", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ client_id: Deno.env.get("STRAVA_CLIENT_ID"), client_secret: Deno.env.get("STRAVA_CLIENT_SECRET"), code: codigo, grant_type: "authorization_code" }),
  });
  if (!r.ok) return volta("erro");
  const t = await r.json();
  await admin.from("integracoes").upsert({ user_id: e.user_id, provedor: "strava", perfil: e.perfil, conta: String(t.athlete?.id ?? ""), access_token: t.access_token, refresh_token: t.refresh_token, expira: new Date(t.expires_at * 1000).toISOString() });
  return volta("ok");
});
