# Basic Board Game Tracker

A simple browser-based board game tracker for custom group activities. It works like a lightweight Mario Party-style race: set the number of players, rank everyone after each offline activity, and the app moves each player along the board.

## How It Works

- Supports 1 to 8 players.
- Players are named automatically as `Player 1`, `Player 2`, etc.
- The board has 30 spaces arranged as a winding path.
- Spaces can be blue, red, or green. For now, colors are visual only.
- After each activity, rank all players in finish order.
- Movement awards are:
  - 1st place: 5 spaces
  - 2nd place: 3 spaces
  - 3rd place: 2 spaces
  - Everyone else: 1 space
- The first player to reach or pass space 30 wins.

## Run It

Open `index.html` in a browser.

No install step or build step is required. This is a plain HTML, CSS, and JavaScript app.

## Project Files

- `index.html` - page structure
- `style.css` - board and app styling
- `script.js` - game rules, board layout, player movement, and win logic

## Tweaking The Game

The main settings are at the top of `script.js`.

To change board colors, edit `BOARD_SPACES`:

```js
const BOARD_SPACES = [
  "blue", "blue", "red", "blue", "green"
];
```

To change the shape of the path, edit `BOARD_PATH_POINTS`. Each point controls where one board space appears.

To change movement awards, edit `MOVEMENT_AWARDS`:

```js
const MOVEMENT_AWARDS = {
  first: 5,
  second: 3,
  third: 2,
  rest: 1
};
```

## Notes

- Refreshing the page resets the game.
- Space colors do not have effects yet.
- If multiple players finish in the same round, the highest-ranked finisher wins.
