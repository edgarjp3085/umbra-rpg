# UMBRA RPG — Valverde (v2.0 história)

Era `jogo.html` (arquivo único). Agora é projeto modular:

```
umbra-rpg/
  index.html          markup + telas (menu, intro, diálogo, HUD)
  css/style.css       todo o visual
  js/00-base.js       canvas, resize, utils
  js/01-audio.js      WebAudio, música, i18n PT/EN, volume
  js/02-state.js      estado global, player, stats (HP/MP)
  js/03-items.js      raridades, geração de loot
  js/04-dungeon.js    masmorra procedural + baú da Amanhecer + fossos
  js/05-loot.js       combate, magias, baús lendários, selo do Guardião
  js/06-fx.js         partículas e textos
  js/07-update.js     loop de gameplay (dash sobre fossos, prompts)
  js/08-draw.js       render Zelda-SNES (grama/árvores/fossos/dia)
  js/09-ui.js         menu, intro, loja, level-up, morte->santuário
  js/10-input.js      teclado, mouse, touch, gamepad, diálogo
  js/11-loop.js       game loop
  js/story.js         prólogo, Ancião, Lyra
  js/overworld.js     Valverde (vila/bosque/fossos/portal/NPCs/santuários)
  js/quests.js        8 quests + flags de progressão
  js/savegame.js      save localStorage, santuário, continuar, respawn
  js/boot.js          liga botões e continua save existente
  test/smoke.js       30 testes automatizados da campanha (node test/smoke.js)
```

## História (salvar Lyra)
Ash, aprendiz do ferreiro. A UMBRA engoliu Lyra pela fenda ao norte.
Ancião Maren → Espada Enferrujada (baú da vila) → Botas do Vento (bosque,
dash atravessa fossos) → masmorra → Espada do Amanhecer (baú dourado,
Andar 2) → Guardião no Andar 3 (só a Amanhecer o fere: selo reduz
todo o resto a 10%) → portal de volta → Lyra na vila → final.
Depois do final: masmorra infinita livre (q_free).

## Gating (só passa com o item)
- Fosso (tile 3): `blocked()` barra tudo, exceto dash com Botas do Vento
  (`pitOK` em 07-update). Sem as botas não chega ao portal.
- Guardião: `damageEnemy` reduz tudo a 10% sem `flags.dawnblade`.
- Baú da Amanhecer só nasce no Andar 2 (`genLevel`).

## Save (Zelda-like, sem permadeath)
Santuários (E): cura total +1 poção + salva. Autosave ao trocar de andar
e nos marcos da quest. Morte: revive no santuário, -20% ouro, progresso
mantido. Menu mostra CONTINUAR se houver save.

## Correções v1.4.1 (09/12/2026)
- Morte com 0 de ouro não mostra mais "(-0)": o texto do revive e a tela de morte só citam -20% quando há ouro a perder.
- Baú: banner (ESPADA ENFERRUJADA / BOTAS DO VENTO / ESPADA DO AMANHECER) agora aparece 1.100 ms depois do texto flutuante, sem sobrepor.
- Prólogo: overlay com `justify-content:safe center` + painel com `margin:auto` e altura máxima — o botão CONTINUAR não é mais cortado em telas baixas (1280x720 no itch.io).
- Casas de Valverde: colisão agora cobre todo o desenho (6-15 x 29-33); antes só 2 blocos 3x3 eram sólidos e dava para atravessar parede/telhado.
- Masmorra menos escura: raio de luz do jogador 215→300, tochas 85→120, escuridão base .86→.72 com queda mais suave.
- Objetivo: rastreador de quest desceu de top:118 para top:148 — antes sobrepunha o HUD de ouro/abates/poções no canto superior esquerdo.

## Otimizações e novidades (v1.4)
Performance (fim das travadas):
- **Cache de tiles**: o mapa estático é pintado uma vez num canvas offscreen; cada
  frame só copia a região visível (1 `drawImage`) em vez de redesenhar ~400 tiles.
- **Névoa em miniatura**: mapa de exploração 44×44 copiado e escalado de uma vez.
- **Luz cacheada**: sprite radial pré-renderizado + buffer em meia resolução, sem
  `createRadialGradient` por tocha a cada frame.
- **HUD throttled**: DOM atualizado ~12×/s e só quando o valor muda (sem layout thrash).
- **Qualidade gráfica** (Baixo/Médio/Alto) no menu: controla a resolução interna do canvas.
- **Menos GC**: teto de textos de dano, culling de partículas/entidades, fonte cacheada,
  loop pausa o render quando a aba está oculta.

Sistemas e visual:
- **Combo**: matar em sequência sem tomar dano dá até +120% de XP; contador na tela;
  tomar dano zera. (Salvo o recorde em `comboBest`.)
- **Câmera com antecipação** na direção da mira (leve, limitada) para ver melhor o combate.
- **Vinheta** em cache + pulso vermelho quando o HP está abaixo de ~32%.
- **Poeira/brasas** flutuando no ar da masmorra.
- **Bardo de Valverde**: NPC novo com falas que mudam conforme o capítulo (worldbuilding).
- A tecla de tela cheia virou **V** (antes era **F**, que também lançava a bola de fogo).

## Rodar / testar / publicar
- Rodar: abra `index.html` (ou `python3 -m http.server` na pasta).
- Testar: `node test/smoke.js` → 30 pass (joga a campanha inteira com DOM falso).
- Publicar na itch.io: zipar `index.html + css/ + js/` (manter pastas) → upload
  como HTML, viewport 1280x720, mobile + fullscreen. `?demo=1` ainda trava
  a descida no andar 3.
