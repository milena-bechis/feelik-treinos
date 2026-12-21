# Atalho do iPhone: Apple Saúde → feelik

O iPhone não deixa um site ler o Apple Saúde. Um Atalho (app **Atalhos**, que já vem no iPhone) faz a ponte: todo dia ele pega os treinos do dia (inclusive os do Apple Watch) e manda para o feelik.

Antes: no feelik, vá em **Plano → Este app → Apple Saúde**, toque em **Gerar código** e copie. O código liga os treinos ao perfil que está aberto.

## Montar o atalho (5 ações)
No app Atalhos, toque em **+** e adicione, nesta ordem. Os nomes podem mudar um pouco conforme a versão do iOS.

1. **Buscar Amostras de Saúde** (*Find Health Samples*)
   - Tipo: **Treinos** (*Workouts*)
   - Data de Início: **é hoje**
2. **Repetir com Cada** (*Repeat with Each*), usando as amostras da ação 1. Dentro do repetir:
   1. **Formatar Data**: a *Data de Início* do Item de Repetição, formato **ISO 8601**, com a hora.
   2. **Formatar Data**: a *Data de Fim* do Item de Repetição, formato **ISO 8601**, com a hora.
   3. **Dicionário** com três textos:
      - `tipo`: Item de Repetição → **Tipo** (ou **Nome**, o que mostrar "Corrida", "Musculação" etc.)
      - `inicio`: a primeira data formatada
      - `fim`: a segunda data formatada
3. Depois do *Fim do Repetir*, **Obter Conteúdo do URL** (*Get Contents of URL*):
   - URL: o endereço que o feelik mostra (termina em `/functions/v1/saude`)
   - Método: **POST**
   - Cabeçalhos: `x-feelik-token` = seu código
   - Corpo da Solicitação: **JSON**, com o campo `treinos` do tipo **Lista** (*Array*) = **Resultados do Repetir**
4. **Mostrar Resultado** (só para testar; depois pode apagar).

Rode uma vez depois de um treino. A resposta mostra o que entrou, por exemplo `"salvos": ["corrida 32 min (2026-12-21)"]`. O que não entrou aparece em `ignorados`, com o motivo.

## Rodar sozinho todo dia
Atalhos → **Automação** → **+** → **Hora do Dia** → 21:00, Diariamente → **Executar Imediatamente** → escolha o atalho.

Mandar o mesmo treino duas vezes não duplica: o feelik reconhece pelo horário de início.

## Se algo der errado
- `código inválido`: gere outro no app e troque no cabeçalho.
- Nada em `salvos`: confira se a ação 1 achou treinos hoje e se as datas estão em ISO 8601.
- Esporte errado: o feelik lê o nome do treino. Ele reconhece português e inglês (corrida, ciclismo, musculação, beach tennis, pilates…); o que não reconhece vira Funcional, com o nome original na nota.
