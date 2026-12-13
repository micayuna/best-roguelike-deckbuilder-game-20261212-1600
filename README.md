# Verdant Warden 3D — 48 Cards, 27 Rooms, 22 Foes, 1 Boss, Combo + Weather + Dodge

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/micayuna/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/micayuna/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

Entry for the make.fun bounty **best-roguelike-deckbuilder-game-20261212-1600**:
https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600

A bright magical-forest roguelike deckbuilder in plain HTML/CSS/JavaScript,
no build step and no network. Every background, character and card
illustration is drawn from code as layered SVG. v3 adds a real 3D feel:
five parallax depth layers (sky/moon with god rays, far temple ruins, mid
canopy, arena ground with perspective stone rings, foreground framing
trees and falling leaves) that shift at different speeds with the mouse
and drift on their own, shaded outlined characters with rim light, ground
shadows, breathing/lunge/hit-flash/dodge animations and slash effects.
Grow a deck of thorns, venom and sunlight, read every enemy intent before
it hits, and climb a branching 27-room map to the Blight King.

## Features

- Loads straight into a dense opening battle: hero vs Shadow Wolf, elite
  Crystal Stag (back row, depth-scaled) and Ember Fox, 5-card hand fanned
  in 3D, 3 potions, Verdant Rain weather falling
- 48 unique illustrated cards (attack / skill / power / heal) with common /
  rare / epic rarity frames, cost gems, multi-hit, AoE, draw, energy,
  exhaust, retained Block, Poison/Burn synergy finishers and + upgrades
- COMBO chain: alternate card types to build combo; at 3 a Combo Burst
  hits ALL foes (Combo Bloom card and Storm Feather relic feed it)
- Arena WEATHER that rotates every fight with real effects and particles:
  Verdant Rain (heal/turn), Ember Wind (+2 all attacks), Moon Mist
  (+5 Block/turn), Thorn Gale (+3 Thorns)
- DODGE: spend 1 Energy once per turn (button or X key) to negate the
  next enemy hit; Moon Shield, Dragonfly Dew and Thorn Boots grant more
- 22 hand-drawn foes (shadow wolf, crystal stag, bog troll, ember moth,
  frost sprite, giant shroom, web spider, night owl, venom snake, dark
  fairy, living tree and more), 4 elites with random modifiers (Armored /
  Frenzied / Venomous / Colossal), plus the Blight King boss with
  2 minions — every foe telegraphs its next intent
- Branching 27-room map: battle / elite / shop / rest / treasure / mystery
  event / boss, with a room guide legend
- 9 mystery events with real choices (heal, gold, cards, relics, curses)
- 16 relics with real passives and 6 potion types in a 3-slot belt you
  click to drink mid-fight (heal, energy+draw, AoE bomb, strength,
  dodge+block, cleanse+heal)
- Pick-1-of-3 card rewards, elite relic drops, potion drops after fights
- Shop with a hedgehog merchant: cards, relic, potions, card removal
- Rest sites: heal by the campfire OR upgrade a card — a real choice
- Statuses: poison, burn, weak, vulnerable, strength, block, regen, thorns
- Floating damage numbers, idle/lunge animations, procedural WebAudio
  sound and music, pause / restart / mute, keyboard + mouse
  (click cards and rooms, keys 1-9 play cards, E ends turn, M map, D deck)

## Play

Serve `game/` with any static HTTP server and open `index.html` in desktop Chrome.

## License

MIT — see LICENSE.
