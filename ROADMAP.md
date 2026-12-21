# Roadmap do feelik treinos

## A tese

Apps de academia atendem quem já vive na academia. Apps de corrida atendem quem corre. Quase ninguém atende quem tem uma **vida ativa misturada**: joga beach tennis no sábado, pedala no domingo, faz pilates na terça e sabe que precisa de musculação, mas não sabe como encaixar tudo sem se machucar.

O feelik responde a uma pergunta: **"o que eu faço hoje, e como isso cabe na minha semana?"** E responde no tom da marca: no seu ritmo, sem culpa.

## O que já existe (v6)

| Área | O que faz |
|---|---|
| Briefing | 12 perguntas: objetivo, 24 modalidades em 6 grupos, esporte principal, equipamento, nível, dias, duração, horário, lesões e condições, peso e idade, hábitos |
| Gerador de plano | Monta a semana combinando força e esporte; 3 meses em blocos (adaptação, base, evolução); troca exercícios por lesão (joelho, ombro, lombar, tornozelo, quadril, punho); soma exercícios de prevenção do esporte (ombro para raquete, panturrilha para corrida, adutor para futebol...) |
| Hoje | Check-in de sono e corpo que recomenda puxar, seguir, aliviar ou recuperar; plano do dia; hábitos (creatina, água, proteína, sono, mobilidade, passos, lembrete livre) |
| Registro | Ficha com séries, carga, timer de descanso; registro livre de qualquer atividade com minutos, esforço e distância |
| Carga | Carga semanal (minutos × esforço) e alerta quando a semana passa de 1,5× a média das 4 anteriores |
| Lembretes | Google Agenda e arquivo .ics com treinos, creatina, água e sono, repetindo sozinhos |
| Constância | A semente cresce por dia ativo, sem perder progresso |

## O que falta, por prioridade

### Agora: reter (próximas 4 semanas)
1. ~~**PWA instalável com notificação push de verdade.**~~ Feito: manifesto, service worker, ícones e push pelo Supabase (veja `SUPABASE.md`).
2. **Ajuste automático do plano.** Se a pessoa marca "dolorido" três dias seguidos ou a carga dispara, o plano da semana seguinte alivia sozinho. Se fecha todas as séries no teto de repetições, sugere subir a carga.
3. **Vídeo ou GIF de cada exercício.** Texto de "como fazer" não basta para quem está começando.
4. ~~**Modo dupla ou time.**~~ Feito: desafios com período e meta coletiva, ranking por pontos dentro do time, check-in com foto, feed, reações e comentários.

### Depois: crescer (2 a 3 meses)
5. **Integração com Strava e Apple Saúde.** Primeira parte feita: no claude.ai, as atividades do Strava entram pelo conector, sem digitar. No app próprio, o login direto com o Strava e um Atalho do iPhone que manda os treinos do Apple Saúde estão prontos e ligam junto com o Supabase. O Google Fit foi descontinuado; no Android, o Health Connect só funciona em app nativo.
6. **Biblioteca de esportes aberta.** Qualquer um adiciona uma modalidade (aquecimento, sessão, prevenção) por pull request. É a vantagem de ser open source.
7. **Periodização para evento.** "Tenho um torneio de beach tennis em 8 semanas" ou "quero correr 10 km em março" e o plano conta para trás.
8. **Nutrição leve.** Meta de proteína e água já existe; falta registrar refeição com foto e um prato-modelo por objetivo.

### Depois: monetizar (6 meses ou mais)
9. **Profissional no circuito.** Personal, fisioterapeuta ou professor de esporte assina o plano, acompanha a carga e ajusta. A receita vem do profissional, não de anúncio.
10. **Assinatura premium.** Ajuste automático, integrações e histórico ilimitado. O núcleo (briefing, plano, registro) continua grátis.
11. **Parcerias locais.** Arenas de beach tennis, assessorias de corrida e studios de pilates oferecem o app aos alunos.

## Métricas que importam

- **Semanas ativas seguidas** (meta de retenção: 60% ainda ativos na semana 4).
- **Dias ativos por semana** frente aos dias planejados.
- **Briefing concluído** (meta: 85% de quem abre).
- **Lesões relatadas** (que devem cair com o tempo, pelo check-in e pela nota).

## O que não vamos fazer

- Ranking público e streak que zera. Culpa afasta mais gente do que motiva. O ranking existe só dentro de um time que a pessoa escolheu, os pontos nunca zeram e descanso não tira ponto.
- Dieta restritiva ou contagem obsessiva de calorias.
- Diagnóstico médico. O app adapta exercícios a lesões conhecidas, mas sempre manda procurar um profissional quando há dor, condição cardíaca, gestação ou dúvida.
