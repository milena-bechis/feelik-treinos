// feelik treinos: Strava no app próprio.
// acao: "conectar" (devolve o endereço de login do Strava), "status", "atividades", "desconectar".
import { createClient } from "npm:@supabase/supabase-js@2.49.1";
import { cors } from "../_comum/esportes.ts";

const URL_SB = Deno.env.get("SUPABASE_URL")!;
const ID = Deno.env.get("STRAVA_CLIENT_ID") ?? "";
const SEGREDO = Deno.env.get("STRAVA_CLIENT_SECRET") ?? "";
const resp = (d: unknown) => Response.json(d, { headers: cors });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const quem = createClient(URL_SB, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } });
  const { data: { user } } = await quem.auth.getUser();
  if (!user) return new Response("entre primeiro", { status: 401, headers: cors });
  if (!ID || !SEGREDO) return resp({ erro: "strava_nao_configurado" });
  const admin = createClient(URL_SB, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { acao, voltar, perfil } = await req.json().catch(() => ({}));

  if (acao === "conectar") {
    if (typeof voltar !== "string" || !/^https?:\/\//.test(voltar)) return resp({ erro: "endereco_invalido" });
    const estado = crypto.randomUUID();
    await admin.from("oauth_estados").delete().lt("criado", new Date(Date.now() - 15 * 60e3).toISOString());
    await admin.from("oauth_estados").insert({ estado, user_id: user.id, perfil: perfil ?? null, voltar });
    const u = new URL("https://www.strava.com/oauth/authorize");
    u.search = new URLSearchParams({ client_id: ID, response_type: "code", approval_prompt: "auto", scope: "activity:read_all", state: estado, redirect_uri: `${URL_SB}/functions/v1/strava-retorno` }).toString();
    return resp({ url: u.toString() });
  }

  const { data: it } = await admin.from("integracoes").select("*").eq("user_id", user.id).eq("provedor", "strava").maybeSingle();
  if (acao === "status") return resp({ conectado: !!it, perfil: it?.perfil ?? null });
  if (!it) return resp({ erro: "nao_conectado" });

  let token = it.access_token as string;
  if (!it.expira || new Date(it.expira).getTime() < Date.now() + 120e3) {
    const r = await fetch("https://www.strava.com/oauth/token", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ client_id: ID, client_secret: SEGREDO, grant_type: "refresh_token", refresh_token: it.refresh_token }) });
    if (!r.ok) { await admin.from("integracoes").delete().eq("user_id", user.id).eq("provedor", "strava"); return resp({ erro: "nao_conectado" }); }
    const t = await r.json();
    token = t.access_token;
    await admin.from("integracoes").update({ access_token: t.access_token, refresh_token: t.refresh_token, expira: new Date(t.expires_at * 1000).toISOString() }).eq("user_id", user.id).eq("provedor", "strava");
  }

  if (acao === "desconectar") {
    await fetch("https://www.strava.com/oauth/deauthorize", { method: "POST", headers: { Authorization: `Bearer ${token}` } }).catch(() => {});
    await admin.from("integracoes").delete().eq("user_id", user.id).eq("provedor", "strava");
    return resp({ conectado: false });
  }

  if (acao === "atividades") {
    const r = await fetch("https://www.strava.com/api/v3/athlete/activities?per_page=30", { headers: { Authorization: `Bearer ${token}` } });
    if (r.status === 401) return resp({ erro: "nao_conectado" });
    if (r.status === 429) return resp({ erro: "limite_strava" });
    if (!r.ok) return resp({ erro: "strava_" + r.status });
    const lista = await r.json();
    // só o que o app usa
    const atividades = (lista as Record<string, unknown>[]).map((a) => ({ id: a.id, name: a.name, sport_type: a.sport_type ?? a.type, start_date_local: a.start_date_local, moving_time: a.moving_time, distance: a.distance }));
    return resp({ atividades, perfil: it.perfil });
  }
  return resp({ erro: "acao_desconhecida" });
});
