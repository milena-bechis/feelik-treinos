// feelik treinos: avisa o grupo quando alguém registra um treino (ou manda um teste só para si).
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2.49.1";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const url = Deno.env.get("SUPABASE_URL")!;
  const quem = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } });
  const { data: { user } } = await quem.auth.getUser();
  if (!user) return new Response("entre primeiro", { status: 401, headers: cors });
  const { titulo, texto, so_eu } = await req.json().catch(() => ({}));
  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: m } = await admin.from("membros").select("grupo").eq("user_id", user.id).single();
  if (!m) return new Response("sem grupo", { status: 400, headers: cors });
  let q = admin.from("push_subs").select("endpoint, sub, user_id").eq("grupo", m.grupo);
  q = so_eu ? q.eq("user_id", user.id) : q.neq("user_id", user.id);
  const { data: subs } = await q;
  webpush.setVapidDetails(Deno.env.get("VAPID_SUBJECT") ?? "mailto:contato@feelik.app", Deno.env.get("VAPID_PUBLIC_KEY")!, Deno.env.get("VAPID_PRIVATE_KEY")!);
  let enviados = 0;
  for (const s of subs ?? []) {
    try {
      await webpush.sendNotification(s.sub, JSON.stringify({ titulo: String(titulo ?? "feelik").slice(0, 80), texto: String(texto ?? "").slice(0, 160), tag: "time" }));
      enviados++;
    } catch (e) {
      const st = (e as { statusCode?: number }).statusCode;
      if (st === 404 || st === 410) await admin.from("push_subs").delete().eq("endpoint", s.endpoint);
    }
  }
  return Response.json({ enviados }, { headers: cors });
});
