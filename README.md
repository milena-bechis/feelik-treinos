# feelik treinos

App de treino e vida ativa para o celular. É um projeto de teste do **feelik**, um app de treino que ainda está em desenvolvimento. Não é só para quem faz academia: serve para quem joga beach tennis, pedala, corre, luta, faz pilates ou mistura tudo isso.

- **Briefing de entrada**: 12 perguntas sobre objetivo, modalidades (24, de musculação e calistenia a beach tennis, ciclismo, jiu-jítsu e surf), esporte principal, equipamento, nível, dias, duração, horário, lesões, condições de saúde e hábitos.
- **Gerador de plano** (`js/esportes.js`): monta a semana combinando força e esporte, em 3 meses (adaptação, base e evolução). Troca os exercícios que pioram cada lesão e soma exercícios de prevenção para cada esporte. Todo exercício de força tem no mínimo 3 séries.
- **Hoje**: check-in de sono e corpo que recomenda puxar, seguir, aliviar ou recuperar; o plano do dia; hábitos como creatina, água, proteína, sono e mobilidade.
- **Registro**: ficha com séries, carga em kg e timer de descanso; registro livre de qualquer atividade, com minutos, esforço e distância.
- **Carga semanal** (minutos × esforço), com alerta quando a semana sobe rápido demais em relação às 4 anteriores.
- **Lembretes no celular**: links do Google Agenda e um arquivo `.ics` com treinos e hábitos que se repetem sozinhos.
- **Sistema de crescimento**: a semente vira broto, plantinha e árvore conforme os dias ativos, e nunca murcha.

Os dois perfis de exemplo (`perfil1` e `perfil2`) têm fichas feitas à mão em `js/fichas.js`. Os perfis criados pelo briefing são gerados por `gerarPlano()`.

O plano do produto está em [ROADMAP.md](ROADMAP.md).

## Como rodar

Sirva a pasta com qualquer servidor estático (por exemplo `python3 -m http.server`) e abra `index.html`. Sem o banco de dados, a página funciona, mas não guarda nada.

Para salvar, ela usa a capacidade `db` dos artifacts do Claude (`claude.use('db')`), com as coleções `sessoes`, `atividades`, `habitos`, `perfis` e `config`. `python3 build.py` junta tudo num arquivo só, em `dist/index.html`.

## Estrutura

| Arquivo | O que tem |
|---|---|
| `index.html` | Marcação e estilos |
| `js/fichas.js` | Fichas feitas à mão e as 3 fases |
| `js/esportes.js` | Esportes, exercícios por padrão de movimento, hábitos e o gerador de plano |
| `js/app.js` | A tela: hoje, treino, semana, histórico, plano, briefing e lembretes |

Para adicionar um esporte, crie uma entrada em `ESP` com aquecimento, a sessão de cada fase, os padrões de prevenção e um cuidado.

## Aviso

Os planos são um ponto de partida genérico, não uma prescrição. Quem tem lesão ou condição de saúde deve mostrar o plano a um profissional antes de começar.

## Licença

O código está sob a licença MIT (veja `LICENSE`). O nome **feelik**, a semente e a identidade visual são da marca e não estão cobertos pela licença.
