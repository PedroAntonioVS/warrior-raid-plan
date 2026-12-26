# Números de referência

Médias de vários jogadores do parse 100 ao 90, com o mesmo peso para cada boss. Medidas em 26/12/2026 nos bosses da raid de 22/12.
Refaça quando houver patch ou quando as datas ficarem velhas. A API só mostra 2.000 posições, então em alguns bosses de Fury a faixa para no parse 92 ou 93.

## Warrior, antes do Execute (`analisar.py`)

| Medida | Gromor, 22/12 | Fury (70 kills) | Arms (30 kills) |
|---|---|---|---|
| DPS | 651 | 867 | 845 |
| Duração da luta | 220 s | 158 s | 156 s |
| Heroic Strike e Cleave por minuto | 9,6 | 12,9 | 6,5 |
| Rage na hora do Heroic Strike | 67 | 52 | 62 |
| Overpower e Rend por minuto | 0,3 | 1,7 | 6,7 |
| Dano vindo do Windfury | 8,5% | 11,3% | 14,0% |
| Crítico dos golpes brancos | 31% | 36% | 33% |

Arms, luta inteira, por minuto: Mortal Strike 6,6; Overpower 3,5; Hamstring 3,1; Spearing Strike 3,0; Slam 2,8; Rend 2,6; Heroic Strike 4,2.

## O que o grupo usa

- Fury: Lionheart Helm (59 de 70), Valiant's Waistguard (43), Howler's Furs (60), Don Julio's Band (52), Heart of Wyrmthalak (49). 9 a 10 peças encantadas. Mighty Rage Potion em 83% das kills; ninguém usou Major Frenzy Potion.
- Arms: Destiny (26 de 30).

## Simulação com o gear do Gromor (WoWSims d54bd79, 220 s, boss parado)

| Troca | DPS | Diferença |
|---|---|---|
| Hoje, Fury | 909 | |
| Todos os encantamentos mais usados | 929 | +20 |
| Depois disso, Lionheart Helm | 949 | +20 |
| Encantamentos e todas as trocas que subiram o DPS | 966 | +56 |
| Só os talentos do preset Fury | 922 | +13 |
| Só trocar Mighty Rage por Major Frenzy | 898 | -11 |
| Arms com Destiny (Crusader) no lugar das duas espadas, talentos do preset Arms, mesmo resto | 976 | +67; contra o preset Fury, +54 |

O erro de cada linha é menor que 1. Nos logs reais, Arms não aparece na frente de Fury, então a vantagem de Arms ainda precisa de teste.

## Rogue Subtlety (40 kills em 4 bosses)

DPS 1.006. Por minuto: Hemorrhage 16,7; Death Mark 4,6; Rupture 2,7. Combo points por minuto: Death Mark 21,6; Rupture 11,4; Eviscerate 2,5; Slice and Dice 1,3. Rupture ativo 63%.
