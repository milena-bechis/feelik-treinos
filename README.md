# feelik treinos

App de treino e vida ativa para o celular. É um projeto de teste do **feelik**, um app de treino que ainda está em desenvolvimento. Não é só para quem faz academia: serve para quem joga beach tennis, pedala, corre, luta, faz pilates ou mistura tudo isso.

- **Briefing de entrada**: 12 perguntas sobre objetivo, modalidades (24, de musculação e calistenia a beach tennis, ciclismo, jiu-jítsu e surf), esporte principal, equipamento, nível, dias, duração, horário, lesões, condições de saúde e hábitos.
- **Gerador de plano** (`js/esportes.js`): monta a semana combinando força e esporte, em 3 meses (adaptação, base e evolução). Troca os exercícios que pioram cada lesão e soma exercícios de prevenção para cada esporte. Todo exercício de força tem no mínimo 3 séries.
- **Hoje**: check-in de sono e corpo que recomenda puxar, seguir, aliviar ou recuperar; o plano do dia; hábitos como creatina, água, proteína, sono e mobilidade.
- **Registro**: ficha com séries, carga em kg e timer de descanso; registro livre de qualquer atividade, com minutos, esforço e distância.
- **Carga semanal** (minutos × esforço), com alerta quando a semana sobe rápido demais em relação às 4 anteriores.
- **Lembretes no celular**: links do Google Agenda e um arquivo `.ics` com treinos e hábitos que se repetem sozinhos.
- **Time**: desafios com início, fim e meta coletiva (dias ou minutos). Ranking dentro do time: 1 ponto por dia ativo e mais 1 a cada 30 min, até 4 por dia. Check-in com foto, feed, reações e comentários.
- **Strava**: no claude.ai, importa as atividades recentes pelo conector do Strava.
- **Tema claro e escuro**, seguindo o sistema ou escolhido em Plano.
- **Sistema de crescimento**: a semente vira broto, plantinha e árvore conforme os dias ativos, e nunca murcha.

Os dois perfis de exemplo (`perfil1` e `perfil2`) têm fichas feitas à mão em `js/fichas.js`. Os perfis criados pelo briefing são gerados por `gerarPlano()`.

O plano do produto está em [ROADMAP.md](ROADMAP.md).

## Como rodar

O mesmo código roda de três jeitos. `js/backend.js` escolhe sozinho:

| Modo | Quando | Onde os dados ficam |
|---|---|---|
| claude | dentro de um artifact do Claude | `claude.use('db')`, fotos em `assets` |
| local | `config.js` sem Supabase | no aparelho (localStorage), com backup em arquivo |
| nuvem | `config.js` com Supabase | Supabase: login por e-mail, grupos, tempo real e push |

**App próprio (PWA):** sirva a pasta com qualquer servidor estático (`python3 -m http.server`) ou pelo GitHub Pages. Ele instala na tela inicial e abre sem internet. Para sincronizar entre aparelhos, ter o time com outras pessoas e receber notificação com o app fechado, siga [SUPABASE.md](SUPABASE.md).

**Artifact do Claude:** `python3 build.py` junta tudo em `dist/index.html`, sem o que só serve ao app próprio (marcado com `data-pwa`).

## Estrutura

| Arquivo | O que tem |
|---|---|
| `index.html` | Marcação e estilos |
| `js/fichas.js` | Fichas feitas à mão e as 3 fases |
| `js/esportes.js` | Esportes, exercícios por padrão de movimento, hábitos e o gerador de plano |
| `js/app.js` | A tela: hoje, treino, time, histórico, plano, briefing, lembretes e tema |
| `js/backend.js` | Os três modos de guardar dados |
| `js/pwa.js` | Instalar, entrar, grupo, notificações e backup (só no app próprio) |
| `sw.js`, `manifest.webmanifest`, `icons/` | O app instalável |
| `supabase/` | Banco, regras de acesso e as funções de notificação |

Para adicionar um esporte, crie uma entrada em `ESP` com aquecimento, a sessão de cada fase, os padrões de prevenção e um cuidado.

## Aviso

Os planos são um ponto de partida genérico, não uma prescrição. Quem tem lesão ou condição de saúde deve mostrar o plano a um profissional antes de começar.

## Licença

O código está sob a licença MIT (veja `LICENSE`). O nome **feelik**, a semente e a identidade visual são da marca e não estão cobertos pela licença.
