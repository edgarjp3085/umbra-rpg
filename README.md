# ⚔️ UMBRA RPG

Action RPG roguelike em HTML5 (PT-BR/EN). Ash, aprendiz de ferreiro, desce a masmorra procedural para resgatar Lyra da UMBRA: loot com raridades, magias, baús lendários, santuários que salvam o progresso e um Guardião que só a Espada do Amanhecer consegue ferir.

▶️ **Jogue no itch.io:** https://edgarj-pereira.itch.io/umbra-rpg (v1.4.1)

## Como jogar

- **Setas/WASD** — mover · **Espaço** — atacar · **Shift** — dash (com as Botas do Vento, atravessa fossos)
- **E** — interagir/santuário · mouse, toque e gamepad também funcionam
- Morrer não apaga o progresso: você revive no santuário com -20% do ouro.

## Tecnologias

HTML5 Canvas + JavaScript puro modular (`js/`), WebAudio, save em `localStorage`, testes automatizados em `test/smoke.js` (`node test/smoke.js`).

## Rodar localmente

Abra `index.html` no navegador ou sirva a pasta: `python3 -m http.server`.
