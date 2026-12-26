# Plano de raid do Warrior

Plano de raid para Warrior Fury e Arms no World of Warcraft Forever, feito para subir o parse.

**Abrir:** https://pedroantoniovs.github.io/warrior-raid-plan/

| Aba | O que mostra |
| --- | --- |
| Bosses | Hora de cada cooldown, skills do boss com a resposta do warrior e cronômetro ao vivo |
| Logs | Parse por boss, uso de cooldowns e histórico das últimas raids |
| Grupo | Buffs que dependem dos outros, sempre só da última raid |
| Classes | Cada DPS da raid ao lado da mesma spec: DPS por fonte, o que melhorar e pontos fortes |
| Melhorias | O que trocar, onde conseguir e quanto custa |
| BiS | Lista de Fury com duas armas e de Arms com arma de duas mãos |
| Rotação | Prioridade, Rage e comparação com o topo |
| Checklist | O que conferir antes de entrar |

## Arquivos

| Arquivo | Conteúdo |
| --- | --- |
| `raids/AAAA-MM-DD.json` | Tudo o que veio do log de uma raid |
| `raids/index.json` | Lista das raids |
| `guia.js` | O que vale para qualquer raid: bosses, skills, rotação, BiS e melhorias |
| `app.js` | Código que lê os arquivos e desenha a página |
| `index.html` | Estrutura e visual |
| `conferir.py` | Procura erros nos arquivos das raids |
| `log/pedido.json` | Qual log baixar pela API do Warcraft Logs |
| `log/baixar.py` | Baixa o log pedido |
| `log/analisar.py` | Mede os dados baixados e compara com uma raid salva |

## Adicionar uma raid

1. Crie `raids/AAAA-MM-DD.json`. Copie a última raid completa e troque os números.
2. Coloque o nome do arquivo em `raids/index.json`.
3. Rode `python3 conferir.py`. Ele avisa se faltar algo ou se um horário cair fora da luta. Se o código mudou, ele também atualiza o endereço dos arquivos em `index.html`.
4. Suba os arquivos. Não é preciso mexer no código.

A página calcula sozinha os títulos, o parse médio, a diferença para a kill anterior, o histórico, o tempo sem Windfury e a duração usada no plano de cada boss.

### Campos

Os horários são em segundos desde o início da luta.

| Campo | Uso |
| --- | --- |
| `data`, `zona`, `report`, `fonte` | Dia, raid, código do Warcraft Logs e número do jogador no log |
| `presente` | `false` quando o log é do grupo e o jogador não estava. Só a duração é usada |
| `pocao` | Nome e duração da poção usada |
| `kills` | Um item por boss: `duracao`, `execute` (início abaixo de 20%, ou `null` se não houve), `parse`, `dps`, `deathWish`, `recklessness`, `pocao`, `leitura`, `semWindfury` e `windfuryDuvida` |
| `notasDoPlano` | Frase extra no plano de um boss |
| `destaques` | Os três avisos no topo da aba Logs |
| `grupo` | `numeros`, `pedidos`, `bom` e `suaParte`, da aba Grupo |
| `comparacao` | DPS por fonte contra outros jogadores. Com `texto` e `rotulo`, vale para a raid toda; com `boss` e `topo`, para uma luta |
| `rotacao` | Comparação na aba Rotação, por spec. `coluna` é o nome do outro grupo |
| `classes` | Aba Classes. `log/classes.py` grava os números; `melhorar` e `fortes` são pares de título e texto, escritos à mão |
| `gear` | Peça usada em cada slot. As que estão na BiS já aparecem marcadas |
| `checklist` | Troca o texto de um item do checklist |

Se a raid nova não tiver `comparacao`, `rotacao`, `classes` ou `gear`, a página usa a mais recente que tiver e diz a data.

Uma raid antiga pode ter só `duracao` e `parse` em cada boss.

## Baixar um log pela API

Mudar `log/pedido.json` na `main` inicia a automação `Baixar log`. Ela grava no branch `dados-log`, que só guarda o último log:

- `status.json`: se deu certo, o motivo de uma falha e os pontos gastos.
- `resumo.json`: lutas, jogadores, habilidades e parses.
- `kill-N.json.gz`: golpes com Rage, dano, buffs e equipamento do jogador, e as tabelas da raid.
- `topo-N.json.gz`: o mesmo, de outros jogadores, só para as lutas em `topo.fights`. `quantos` traz os primeiros do ranking, `parecidos` os melhores com luta de duração parecida e `mediana` os do fim do ranking público, que hoje fica perto do parse 92. `faixa` traz jogadores espalhados por igual do parse 100 ao 90, com `rank.parse` em cada um.

Para funcionar, o repositório precisa dos Secrets `WCL_ID` e `WCL_SEGREDO`, de uma chave criada em https://forever.warcraftlogs.com/api/clients/ e com os novos limites ligados em https://forever.warcraftlogs.com/profile. A chave nunca fica nos arquivos.

Para medir: `git fetch origin dados-log`, extraia o branch em uma pasta vazia com `git archive` e rode `python3 log/analisar.py PASTA AAAA-MM-DD`.

Para comparar qualquer classe com o grupo do ranking: `python3 log/comparar.py PASTA`. Mostra golpes, recursos, dano, buffs, talentos, gear e encantamentos. `--lutas 1,9` escolhe as lutas, `--kills` usa os kills de outra pasta e `--db` troca IDs por nomes.

Para comparar todos os DPS da raid, use `"dps": {"fights": [1, 14, 26, 45, 51], "faixa": 2}` no pedido. O dado vem em `dps.json.gz`, com as tabelas prontas de cada jogador e do grupo de cada spec. `specs` limita as specs, `jogadores: false` baixa só o grupo e `reserva` é quantos pontos deixar sobrando. Cada kill gasta cerca de 5 pontos. Depois, `python3 log/classes.py PASTA` mostra as medidas e `--json raids/AAAA-MM-DD.json` grava os números.

As médias atuais ficam em `log/referencia.md`.

## Simular uma troca

`log/sim/montar.sh PASTA` baixa e compila o WoWSims do Forever. Depois, `python3 log/sim/simular.py --sim PASTA --perfil fury --kill KILL --topo PASTA_DO_RANKING` lê o gear do log e mede, uma por uma, as trocas que o grupo usa. Perfis: `fury`, `arms` e `sub`. Compare só as diferenças entre as linhas.

## Testar no computador

A página lê arquivos, então precisa de um servidor local: `python3 -m http.server` e depois http://localhost:8000.

## Como os logs são lidos

Os números da aba Rotação vêm do Warcraft Logs, evento por evento, e não de contagem de golpes.

- **Rage:** curva real da luta (`type=resources&spell=101`). O valor usado é o do instante antes de cada golpe.
- **Cooldowns:** usos divididos pelo máximo possível, só na parte antes do Execute.
- **Sweeping Strikes:** início e fim reais do buff. Cada dano extra é ligado ao golpe que gastou a carga. Golpe branco e Windfury também gastam.
- **Páginas:** a tela de eventos mostra 300 linhas por vez, então é preciso seguir as próximas páginas.
- **Comparação:** topo, parse mediano e a própria luta, no mesmo boss. Duração, gear e Windfury mudam o resultado, então os números indicam hábito, não DPS ganho.

## Observações

As fotos e os detalhes dos itens vêm do Wowhead, pelo script oficial de tooltips. Ajustes e checklist ficam salvos só no navegador de quem usa. As fontes estão no rodapé da página. Projeto de fã, sem vínculo com a Blizzard Entertainment.
