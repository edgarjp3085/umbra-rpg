# Cenários — Bíblia do Level Design (por Especialista de Cenários)

Grade: 44x44, 48px. Tiles: 0 parede, 1 chão, 2 escada/portal, 3 fosso, 4 porta fechada.
Tudo implementável com tiles + trigger de proximidade. Sem sprites externos.

## Biomas (andar => tema)
- 1-3 Cripta (atual). 4-6 Caverna Glacial. 7+ Profundeza Vulcânica (futuro). 6? Ruína Afundada (futuro).

### B1. Caverna Glacial (4-6)
Paleta: chão `#C9E4EF`/`#EAF7FD` detalhe/`#9ABED1` sombra; parede `#5A7A9A` + topo neve `#F2FBFF` + rachadura `#2F4A62`; luz fria.
Mecânica: gelo escorregadio — soltar a direção desliza (ACC 12 -> 4.5). Fosso vira buraco com água (mesma colisão).

### B2. Profundeza Vulcânica (7+, FUTURO)
Paleta: chão `#2B1A18`/`#4A2A24` + brasa `#FF6B35`; parede `#1A0F0E` + borda lava `#E83A0A`; fog forte.
Mecânica: tile 3 = lava (bloqueia a pé; dash+botas atravessa tomando 1 de dano, cd 0.8s).

### B3. Ruína Afundada (FUTURO)
Paleta: pedra-musgo `#3E5A4C`/`#6FA287`, parede `#2E3B4E` + `#7BA7BC`, água `#1B4D6E`.
Mecânica: água profunda bloqueia até dash; ponte 1x3 surge via placa (troca tiles).

## Templates de sala (implementar nesta ordem)
1. Arena do Pilar (13x11, 4 pilares 2x2, melee centro + ranged cantos) S/5
2. Corredor da Emboscada (15x5, 4 surgem no meio por trigger) S/5
3. Câmara do Tesouro Trancada (9x9, porta por placa ou kill-all) S/5
4. Cruz do Fosso (fossos em cruz 1-tile, ilha central) S/4
5. Santuário Sitiado (save + 3 inimigos dormentes) S/4
6. Jaula do Mini-boss (anel fecha no trigger, elite + adds) M/5
7. Sala das Tochas (dano cheio só sob luz) M/4
8. Ponte Quebrada (rio 3-tiles, tile-ponte via placa) S/4
9. Mercado Sombrio (atacar mercador = emboscada) S/3
10. Labirinto em U (beco falso + espinhos) S/3
11. Câmara Eco (portas fecham, 2 ondas) M/4
12. Sala Sacrifício (placa: -1 coração, abre ponte p/ baú) M/4

## Armadilhas
- T1 Espinhos: ciclo 2s seguro/1s ativo, 4 triângulos, dano 1. S/5
- T2 Dardo: parede com buraco, dispara projétil reto lento (reusa `projs`), cd 3s. S/4
- T3 Piso falso: 2 pisadas vira fosso 10s. S/4
- T4 Pedra sentinela: bloco anda 1 tile/0.5s até parede. M/3

## Puzzles
- P1 Placa->Porta: pisar abre (mantém). S/5
- P2 Tochas em ordem: errou spawna 2 inimigos. M/4
- P3 Bloco empurrável 1-tile até a placa. M/4
