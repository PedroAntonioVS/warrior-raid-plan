# Plano de raid do Warrior

Página de apoio para raid de Warrior Fury e Arms no World of Warcraft: Forever.

**Site:** https://pedroantoniovs.github.io/warrior-raid-plan/

## O que tem

- **Bosses:** cooldowns pelo relógio no pull e pela vida do boss no final, skills com a resposta do warrior e cronômetro ao vivo para 22 bosses.
- **Logs:** parse e cooldowns de cada kill, a partir do Warcraft Logs.
- **Grupo:** Windfury e outros buffs e debuffs que dependem da raid, sempre da última raid.
- **Melhorias:** comparação com um Fury do top 30 e lista do que trocar.
- **Rotação** e **Checklist** pré-raid.

## Como mexer

Tudo está em `index.html`, sem build. As fotos e os detalhes dos itens vêm do Wowhead, pelo script oficial de tooltips. Os dados ficam no começo do script:

| Constante | Conteúdo |
| --- | --- |
| `B` | Bosses, com o que fazer, o que evitar e o momento dos cooldowns |
| `SK` | Skills de cada boss e a resposta do warrior |
| `LT` | Duração da kill e início do Execute, em segundos |
| `LOG` | Parse, DPS e horários dos cooldowns do último log |
| `WF` | Trechos sem Windfury na última raid, em segundos |
| `ASK` | O que combinar com cada função e a mensagem pronta |
| `EV` | Parse da kill anterior |
| `BIS` | Listas BiS de Fury e Arms, com a origem de cada peça |
| `HAS` | Peças que já vêm marcadas na aba BiS |
| `IT` | Itens: id no Wowhead, ícone, qualidade, item level e desenho reserva |
| `PHOTO` | 1 carrega as fotos do Wowhead; 0 usa só os desenhos |

Para ver no computador, abra o `index.html` no navegador. Ajustes e checklist ficam salvos só no navegador de quem usa.

As fontes estão no rodapé da página. Projeto de fã, sem vínculo com a Blizzard Entertainment.

## Como os logs são lidos

Os números da aba Rotação vêm do Warcraft Logs, evento por evento, e não de contagem de golpes.

- **Rage:** curva real da luta (`type=resources&spell=101`). O valor usado é o do instante antes de cada golpe.
- **Cooldowns:** usos divididos pelo máximo possível, só na parte antes do Execute.
- **Sweeping Strikes:** início e fim reais do buff. Cada dano extra é ligado ao golpe que gastou a carga. Golpe branco e Windfury também gastam.
- **Páginas:** a tela de eventos mostra 300 linhas por vez, então é preciso seguir as próximas páginas.
- **Comparação:** topo, parse mediano e a própria luta, no mesmo boss. Duração, gear e Windfury mudam o resultado, então os números indicam hábito, não DPS ganho.
