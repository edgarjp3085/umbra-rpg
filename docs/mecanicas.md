# Mecânicas — Bíblia de Systems (por Especialista de Mecânicas)

Fórmulas do projeto: HP inimigo x(1+(f-1)*.38) | dano x(1+(f-1)*.22).
DPS melee ref: espada 2.22 (range 60, arco 2.1, cd 0.45, mult 1.0).

## Novos inimigos (ordem: xamã, carniçal, vespa, arrasador, tecelã, sentinela, olho, espreitador)
| Nome | HP | Dano | Vel | XP | Estreia | IA |
|---|---|---|---|---|---|---|
| Vespa do Fosso (voa, ignora fosso) | 45 | 10 | 130 | 14 | F2 | seno + rasante 220px/s a cada 4s (telegrafa 0.5s) |
| Carniçal Pólvora (suicida) | 35 | 30 (raio 80) | 110/165 | 12 | F3 | a 120px acende 0.8s e explode; morto antes = sem explosão |
| Xamã Fungo (suporte) | 70 | 8 | 75 | 20 | F4 | foge <150px; cura aliado menor %HP em 280px a cada 2.5s (20+10*(f-1)); interrompido por dano |
| Arrasador Cornudo | 90 | 14/22 | 80/280 | 18 | F3 | alinha reta (telegrafa 0.6s), investe 350px; parede = atordoa 1s (+50% dano) |
| Tecelã Cinzenta | 60 | 8+slow | 85 | 16 | F4 | cospe zona lenta 60px/3s (máx 2); 1 hit destrói teia |
| Sentinela de Bronze | 160 | 18 | 55 | 28 | F5 | escudo frontal -75%; slam telegrafado; expõe costas 1.2s |
| Olho Atirador | 55 | 12 | 70 | 16 | F5 | laser 1s -> projétil 320px/s a 400px; recua <200px |
| Espreitador Sombrio | 75 | 13/22 costas | 120/150 | 22 | F6 | invisível >250px, reaparece atrás (brilho 0.4s antes); fogo revela |

## Chefes novos (FUTURO)
- F6 KARNAK O FUNDIDO: HP 6380, soco triplo, anel 10 projéteis, invoca arrasadores, piso ferve. Arena: lava nas bordas + 4 pilares destrutíveis.
- F9 AVATAR DO ECLIPSE: HP 10504, dash+nova+anel, chuva sombria, gravidade em cruz. Arena: 6 pilares (-8% dano/boss cada).

## Armas (FUTURO)
- Lança: range 95, arco 0.6, cd 0.55, 1.1x, perfura; 3º hit 1.5x quebra escudo.
- Martelo: range 55, arco PI, cd 0.85, 2.0x + AoE 0.6x; stun; sem dash-cancel 0.25s.
- Adagas: range 45, arco 1.2, cd 0.38, 0.55x+0.55x; dash-attack 1.35x total.

## Dívidas de balanceamento (aplicar com cuidado)
1. Poção 45% sem custo -> cargas 2/andar + 35% + cast 0.9s interrompível.
2. Dash i-frames + cd 0.9 -> cd 1.15s, i-frames só 0.22s iniciais.
3. Magia domina melee -> fogo 1.6x/18MP cast 0.35s; raio 2.8x/35MP cast 0.5s; regen só fora de combate.
4. Defesa def/(def+40) -> divisor 60 ou cap 50%.

## Pacto da Dor / Eclipse Pactuado (FUTURO, pós-F9)
8 pactos x 3 níveis (HP/dano/vel/custo magia/nº inimigos...). +8% loot e +1.5% rar4 por ponto de Tormento. Marcos de recompensa em 5/10/15/20 pts.
