# YF Parents Appreciation Night 2026

A browser-based board game tracker for YF Parents Appreciation Night 2026. The app runs a full-screen board, lets an operator rank players after each activity, moves players one at a time, and tracks the order that players reach the finish.

## How It Works

- Supports 1 to 8 players.
- Players are assigned distinct color names automatically, such as Purple, Orange, Pink, and Cyan.
- The board has 30 spaces arranged as a winding path.
- After each activity, click players in finish order.
- Movement awards are:
  - 1st place: 6 spaces
  - 2nd place: 4 spaces
  - 3rd place: 2 spaces
  - Everyone else: 1 space
- Players move one at a time, one space at a time.
- When a player lands, a popup shows the space type:
  - Red: bad spot
  - Blue: neutral spot
  - Green: reward spot
- After all movement is complete, click `Next Activity` to start the next activity.

## Finishing The Game

- The game does not end when the first player reaches the finish.
- Finished players are listed under the activity ranking panel.
- Finished players are removed from later activity rankings, so remaining players can keep playing for 2nd, 3rd, and so on.
- The operator can click `Finish Game` at any time after starting the game.
- The game also ends automatically when all players reach the finish.
- Final results are ordered by finish order first, then by current board position for players who have not finished.

## Run It

Open `index.html` in a browser.

From WSL inside the project folder, you can run:

```bash
explorer.exe index.html
```

No install step or build step is required. This is a plain HTML, CSS, and JavaScript app.

## Project Files

- `index.html` - page structure and modal markup
- `style.css` - board, layout, modal, and control styling
- `script.js` - game rules, board layout, movement sequence, landing popups, and final results logic

## Tweaking The Game

The main settings are at the top of `script.js`.

To change board space colors, edit `BOARD_SPACES`:

```js
const BOARD_SPACES = [
  "blue", "blue", "red", "blue", "green"
];
```

To change movement awards, edit `MOVEMENT_AWARDS`:

```js
const MOVEMENT_AWARDS = {
  first: 6,
  second: 4,
  third: 2,
  rest: 1
};
```

To change player colors and names, edit `PLAYER_PRESETS`.

To change the shape of the path, edit `BOARD_PATH_POINTS`. Each point controls where one board space appears.

## Notes

- Refreshing the page resets the game.
- Red, blue, and green spaces currently show landing popups; they do not change movement rules yet.
- `Finish Game` is useful when the event needs to wrap before every player reaches the finish.
