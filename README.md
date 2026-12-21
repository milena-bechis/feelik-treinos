# feelik treinos

Ficha de treino de academia para o celular, num único arquivo HTML. É um projeto de teste do **feelik**, um app de treino que ainda está em desenvolvimento.

- **Fichas de treino** com séries, repetições, descanso e carga em kg: um perfil com 5 dias (A a E, cada músculo duas vezes por semana) e outro com ABC intercalado com pilates. Todo exercício tem no mínimo 3 séries.
- **Timer de descanso**: ao marcar uma série, ele começa a contar o descanso daquele exercício.
- **Check-in de energia** ("Como você se sente hoje?"): no dia leve, a ficha tira uma série de cada exercício.
- **Plano de 3 meses** (adaptação, base e evolução) que muda a cada mês, com cardio, pilates e caminhada.
- **Sistema de crescimento**: a semente vira broto, plantinha e árvore conforme os dias treinados, e nunca murcha.
- Histórico, calendário das últimas semanas e evolução das cargas.

Os dois perfis de exemplo (`perfil1` e `perfil2`) ficam no objeto `P` do script, junto com as fichas. Para criar outro perfil, copie um deles e troque os exercícios.

## Como rodar

Abra `index.html` no navegador. Sem o banco de dados, a página funciona para ver as fichas, mas não guarda os treinos. Para salvar, ela usa a capacidade `db` dos artifacts do Claude (`claude.use('db')`), que guarda cada treino em `sessoes/<perfil>_<data>_<ficha>`.

## Aviso

As fichas são um ponto de partida genérico, não uma prescrição. Quem tem lesão ou condição de saúde deve mostrar o plano a um profissional antes de começar.

## Licença

O código está sob a licença MIT (veja `LICENSE`). O nome **feelik**, a semente e a identidade visual são da marca e não estão cobertos pela licença.
