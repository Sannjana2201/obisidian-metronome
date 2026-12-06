# Vitric Adventure

Vitric Adventure is a 2D volcanic-glass puzzle platformer built with plain HTML, CSS, JavaScript, and the HTML5 Canvas API. No build step or package installation is required.

## Run the game

1. Keep `index.html`, `style.css`, and `game.js` together in the same folder.
2. Open `index.html` in a current desktop or mobile browser.

If your browser restricts local files, serve the folder locally instead:

```sh
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser. Stop the local server with **Ctrl+C**.

## How to play

- **Move:** A/D or the left/right arrow keys. On mobile, hold the direction buttons.
- **Jump:** W, Up Arrow, Space, or a mouse click on the game canvas. On mobile, tap **Jump**.
- **Level 3 powers:** jump again while airborne for a double jump; press **Shift** or tap **Dash** for one short crystal dash per airtime. Both powers recharge when you land.
- **Timing switch:** Press **F** or tap **Interact** when the moving platform aligns with the gold marker.
- **Crystal carriage:** Press **E** or tap **Interact** to activate it, then use its arrows to slide the pendulum to the marker.
- **Pause:** Press **Esc** or **P**, or use the on-screen Pause button.
- **Sound and fullscreen:** Use their controls in the game screen. Fullscreen availability depends on browser permissions.

Collect the glass shards and activate every required switch to unlock each exit. Glowing crystals are optional score bonuses.

## Project files

- `index.html` - game layout, menus, game controls, and status screens.
- `style.css` - visual design, animations, fullscreen, and responsive desktop/mobile layouts.
- `game.js` - Canvas rendering, physics, levels, puzzles, sound, and input handling.

The game uses no external JavaScript libraries. Its optional display fonts are requested from Google Fonts; system font fallbacks are included.
