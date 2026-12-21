// Tradução dos tipos de atividade de fora (Strava, Apple Saúde) para os esportes do feelik.
const STRAVA: Record<string, string> = {
  Run: "corrida", VirtualRun: "corrida", TrailRun: "trilha", Hike: "trilha", Walk: "caminhada",
  Ride: "ciclismo", VirtualRide: "ciclismo", MountainBikeRide: "ciclismo", GravelRide: "ciclismo", EBikeRide: "ciclismo",
  Swim: "natacao", WeightTraining: "musculacao", Crossfit: "funcional", Workout: "funcional", HighIntensityIntervalTraining: "funcional",
  Yoga: "yoga", Pilates: "pilates", Tennis: "tenis", Padel: "padel", Soccer: "futebol", Basketball: "basquete", Volleyball: "volei",
  RockClimbing: "escalada", Surfing: "surf", StandUpPaddling: "remo", Rowing: "remo", Kayaking: "remo", Canoeing: "remo",
  Skateboard: "skate", InlineSkate: "skate", Dance: "danca", Elliptical: "caminhada", StairStepper: "caminhada",
};
// nomes do Apple Saúde em português e inglês (minúsculo, sem acento)
const PALAVRAS: [RegExp, string][] = [
  [/beach/, "beach"], [/futev/, "futevolei"], [/jiu|bjj/, "jiu"], [/muay|box|kickbox|luta|artes marciais|martial/, "muay"],
  [/pilates/, "pilates"], [/yoga|ioga/, "yoga"], [/calist/, "calistenia"], [/trilha|hik/, "trilha"],
  [/corr|run/, "corrida"], [/camin|walk|eliptic|elliptical|escada|stair/, "caminhada"], [/cicl|bike|bicic|cycl|pedal/, "ciclismo"],
  [/nata|swim/, "natacao"], [/remo|row|caiaque|kayak|canoa|paddle/, "remo"], [/padel/, "padel"], [/tenis|tennis|pickleball|squash|badminton/, "tenis"],
  [/futebol|soccer/, "futebol"], [/basquete|basketball/, "basquete"], [/volei|volleyball/, "volei"], [/escalada|climb/, "escalada"],
  [/surf/, "surf"], [/skate|patin/, "skate"], [/danc/, "danca"],
  [/funcional|functional|hiit|interval|cross|core|cardio/, "funcional"], [/muscula|forca|strength|peso|weight/, "musculacao"],
];
export const RPE: Record<string, number> = { corrida: 6, caminhada: 4, ciclismo: 6, natacao: 6, remo: 6, beach: 7, tenis: 7, padel: 7, futevolei: 7, volei: 7, futebol: 8, basquete: 8, jiu: 8, muay: 8, pilates: 4, yoga: 3, danca: 5, trilha: 5, escalada: 7, surf: 6, skate: 6 };
const semAcento = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export function esporteDe(tipo?: string, nome?: string): string {
  if (tipo && STRAVA[tipo]) {
    const n = semAcento(nome ?? "");
    for (const [re, k] of PALAVRAS.slice(0, 7)) if (re.test(n)) return k; // "Beach tennis" registrado como Workout
    return STRAVA[tipo];
  }
  const n = semAcento(`${tipo ?? ""} ${nome ?? ""}`);
  for (const [re, k] of PALAVRAS) if (re.test(n)) return k;
  return "funcional";
}
export const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-feelik-token" };
