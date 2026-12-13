# The Argon Slumbers

A spooky-fun, Doom-style first-person stealth game for the browser. You're babysitting in the house where the Argon sleeps. Complete each mission without waking her.

**Play:** https://dasteve101.github.io/the-argon-slumbers/

## Controls

| Key | Action |
|---|---|
| WASD / arrows | Move / turn |
| Mouse | Look (click the game to capture the mouse) |
| Shift | Run (loud!) |
| E | Use / pick up / talk (once every 15s) / give |
| F | Torch on/off |
| Scroll (Grandparent) | Dim the torch |
| M | Map |
| Esc | Pause |

## Running locally

It's plain static files with no build step: open `index.html` in a browser.

Dev shortcuts (URL params): `?play=N` jumps straight into level N; add `&cls=grandparent`, `&torch`, `&map`, `&open` (all doors), `&x=..&y=..&a=..` (position/angle), `&wake` (start the chase).

## Code

- `js/data.js`: player types, kids, items and the level maps and mission logic
- `js/art.js`: all textures and sprites, drawn in code
- `js/audio.js`: synthesised sound effects (Web Audio)
- `js/game.js`: raycaster, game loop, HUD and menus
