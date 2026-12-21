// feelik treinos: recebe os treinos do Apple Saúde mandados por um Atalho do iPhone.
// Publicar com --no-verify-jwt. O Atalho se identifica com o código pessoal gerado no app (Plano → Este app).
// Corpo aceito (o servidor é tolerante com os nomes):
//   {"treinos":[{"tipo":"Corrida","inicio":"2026-12-21T07:30:00-03:00","minutos":32,"km":5.1}]}
//   ou um treino só, ou uma lista. "duracao" em segundos também vale; sem duração, usa fim - inicio.
import { createClient } from "npm:@supabase/supabase-js@2.49.1";
import { cors, esporteDe, RPE } from "../_comum/esportes.ts";

const resp = (d: unknown, status = 200) => Response.json(d, { status, headers: cors });
async function sha256(s: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}
const pega = (o: Record<string, unknown>, ...ks: string[]) => { for (const k of ks) for (const c of Object.keys(o)) if (c.toLowerCase() === k) return o[c]; return undefined; };
const numero = (v: unknown) => { const n = parseFloat(String(v ?? "").replace(",", ".").replace(/[^\d.\-]/g, "")); return isFinite(n) ? n : 0; };
function data(v: unknown): Date | null {
  if (!v) return null;
  const s = String(v).trim();
  const br = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\D+(\d{1,2}):(\d{2}))?/);
  if (br) return new Date(`${br[3]}-${br[2].padStart(2, "0")}-${br[1].padStart(2, "0")}T${(br[4] ?? "12").padStart(2, "0")}:${br[5] ?? "00"}:00-03:00`);
  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
}
const diaNo = (d: Date, tz: string) => new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return resp({ erro: "use POST" }, 405);
  const token = (req.headers.get("x-feelik-token") ?? req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "").trim();
  if (!token.startsWith("fk_")) return resp({ erro: "código ausente" }, 401);
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: t } = await admin.from("tokens_saude").select("*").eq("hash", await sha256(token)).maybeSingle();
  if (!t) return resp({ erro: "código inválido. Gere outro no app." }, 401);

  const corpo = await req.json().catch(() => null);
  if (!corpo) return resp({ erro: "o corpo precisa ser JSON" }, 400);
  const lista: Record<string, unknown>[] = Array.isArray(corpo) ? corpo : Array.isArray(corpo.treinos) ? corpo.treinos : Array.isArray(corpo.workouts) ? corpo.workouts : [corpo];
  const hoje = diaNo(new Date(), t.tz);
  const salvos: string[] = [], ignorados: unknown[] = [];

  for (const w of lista.slice(0, 50)) {
    if (!w || typeof w !== "object") { ignorados.push(w); continue; }
    const tipo = String(pega(w, "tipo", "type", "atividade", "activity", "workout") ?? "");
    const nome = String(pega(w, "nome", "name", "titulo", "title") ?? "");
    const ini = data(pega(w, "inicio", "start", "startdate", "data", "date"));
    const fim = data(pega(w, "fim", "end", "enddate"));
    // início e fim são o jeito mais confiável; depois minutos; depois duração (segundos se for grande)
    let min = ini && fim ? (fim.getTime() - ini.getTime()) / 60e3 : 0;
    if (!min) min = numero(pega(w, "minutos", "minutes", "min"));
    if (!min) { const d = numero(pega(w, "duracao", "duration", "segundos", "seconds")); min = d > 600 ? d / 60 : d; }
    min = Math.round(min);
    if (min < 1 || min > 900) { ignorados.push({ ...w, motivo: "duração" }); continue; }
    let km = numero(pega(w, "km", "distancia", "distance"));
    if (km > 300) km = km / 1000; // veio em metros
    const dia = ini ? diaNo(ini, t.tz) : hoje;
    const esporte = esporteDe(tipo, nome);
    const chave = (ini ? ini.toISOString().slice(0, 16) : dia + "-" + tipo + "-" + min).replace(/\W/g, "");
    const id = `${t.perfil}_saude${chave}`;
    const doc = { id, pessoa: t.perfil, data: dia, esporte, min, rpe: RPE[esporte] ?? 6, km: km ? String(Math.round(km * 10) / 10) : "", nota: [nome || tipo, "Apple Saúde"].filter(Boolean).join(" · ").slice(0, 80), ext: "saude:" + chave, criado: Date.now() };
    const { error } = await admin.from("docs").upsert({ grupo: t.grupo, path: "atividades/" + id, col: "atividades", data: doc, autor: t.user_id, atualizado: new Date().toISOString() }, { onConflict: "grupo,path" });
    if (error) ignorados.push({ ...w, motivo: error.message }); else salvos.push(`${esporte} ${min} min (${dia})`);
  }
  await admin.from("tokens_saude").update({ usado: new Date().toISOString() }).eq("hash", t.hash);
  return resp({ recebidos: lista.length, salvos, ignorados });
});
