// feelik treinos: dispara os lembretes do horário. Chamada a cada 5 min pelo pg_cron (veja SUPABASE.md).
// Cada aparelho guardou em push_subs a lista {titulo, texto, hora "HH:MM", dia 0-6 ou vazio = todo dia} e o fuso.
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2.49.1";

const JANELA = 5; // minutos entre uma chamada e outra

function agoraNo(tz: string) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .formatToParts(new Date()).map((x) => [x.type, x.value]));
  const dia = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday);
  return { dia, min: Number(p.hour) * 60 + Number(p.minute) };
}

Deno.serve(async (req) => {
  if (req.headers.get("x-cron-secret") !== Deno.env.get("CRON_SECRET")) return new Response("não autorizado", { status: 401 });
  webpush.setVapidDetails(Deno.env.get("VAPID_SUBJECT") ?? "mailto:contato@feelik.app", Deno.env.get("VAPID_PUBLIC_KEY")!, Deno.env.get("VAPID_PRIVATE_KEY")!);
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: subs, error } = await sb.from("push_subs").select("endpoint, sub, lembretes, tz");
  if (error) return new Response(error.message, { status: 500 });
  let enviados = 0;
  for (const s of subs ?? []) {
    const { dia, min } = agoraNo(s.tz || "America/Sao_Paulo");
    for (const l of s.lembretes ?? []) {
      const [h, m] = String(l.hora).split(":").map(Number);
      const alvo = h * 60 + m;
      const dentro = min - alvo >= 0 && min - alvo < JANELA;
      if (!dentro || (l.dia != null && l.dia !== dia)) continue;
      try {
        await webpush.sendNotification(s.sub, JSON.stringify({ titulo: l.titulo, texto: l.texto, tag: l.titulo }));
        enviados++;
      } catch (e) {
        const st = (e as { statusCode?: number }).statusCode;
        if (st === 404 || st === 410) await sb.from("push_subs").delete().eq("endpoint", s.endpoint); // aparelho desinstalou
      }
    }
  }
  return Response.json({ enviados });
});
