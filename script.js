// Fiddle-friendly game knobs.
const BOARD_SPACES = [
  "blue", "blue", "red", "blue", "green", "blue", "blue", "red", "blue", "blue",
  "green", "blue", "blue", "red", "blue", "blue", "green", "blue", "red", "blue",
  "blue", "blue", "green", "blue", "red", "blue", "blue", "green", "blue", "blue"
];

const MOVEMENT_AWARDS = {
  first: 5,
  second: 3,
  third: 2,
  rest: 1
};

const BOARD_PATH_POINTS = [
  { x: 14, y: 16 },
  { x: 28, y: 16 },
  { x: 42, y: 16 },
  { x: 56, y: 16 },
  { x: 70, y: 16 },
  { x: 84, y: 16 },
  { x: 84, y: 34 },
  { x: 70, y: 34 },
  { x: 56, y: 34 },
  { x: 42, y: 34 },
  { x: 28, y: 34 },
  { x: 14, y: 34 },
  { x: 14, y: 52 },
  { x: 28, y: 52 },
  { x: 42, y: 52 },
  { x: 56, y: 52 },
  { x: 70, y: 52 },
  { x: 84, y: 52 },
  { x: 84, y: 70 },
  { x: 70, y: 70 },
  { x: 56, y: 70 },
  { x: 42, y: 70 },
  { x: 28, y: 70 },
  { x: 14, y: 70 },
  { x: 14, y: 88 },
  { x: 28, y: 88 },
  { x: 42, y: 88 },
  { x: 56, y: 88 },
  { x: 70, y: 88 },
  { x: 84, y: 88 }
];

const PLAYER_COLORS = [
  "#e84f4f",
  "#2d8cff",
  "#22a65a",
  "#f29f05",
  "#9457d8",
  "#ef6aa6",
  "#1f9c9c",
  "#6c7785"
];

const setupView = document.querySelector("#setupView");
const gameView = document.querySelector("#gameView");
const gameOverView = document.querySelector("#gameOverView");
const setupForm = document.querySelector("#setupForm");
const playerCountInput = document.querySelector("#playerCount");
const boardElement = document.querySelector("#board");
const standingsElement = document.querySelector("#standings");
const rankingListElement = document.querySelector("#rankingList");
const roundForm = document.querySelector("#roundForm");
const submitRoundButton = document.querySelector("#submitRound");
const roundNumberElement = document.querySelector("#roundNumber");
const roundSummaryElement = document.querySelector("#roundSummary");
const resetGameButton = document.querySelector("#resetGame");
const playAgainButton = document.querySelector("#playAgain");
const winnerTitleElement = document.querySelector("#winnerTitle");
const winnerDetailsElement = document.querySelector("#winnerDetails");
const finalStandingsElement = document.querySelector("#finalStandings");

let players = [];
let roundNumber = 1;
let winner = null;

setupForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const playerCount = clamp(Number(playerCountInput.value), 1, 8);
  startGame(playerCount);
});

roundForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!isRankingComplete()) return;
  applyRound();
});

resetGameButton.addEventListener("click", showSetup);
playAgainButton.addEventListener("click", showSetup);

function startGame(playerCount) {
  players = Array.from({ length: playerCount }, (_, index) => ({
    id: `player-${index + 1}`,
    name: `Player ${index + 1}`,
    color: PLAYER_COLORS[index],
    position: 0
  }));

  roundNumber = 1;
  winner = null;
  roundSummaryElement.textContent = "";
  showView(gameView);
  renderGame();
}

function showSetup() {
  showView(setupView);
}

function showView(activeView) {
  [setupView, gameView, gameOverView].forEach((view) => {
    view.classList.toggle("hidden", view !== activeView);
  });
}

function renderGame() {
  roundNumberElement.textContent = String(roundNumber);
  renderBoard();
  renderStandings(standingsElement, players);
  renderRankingControls();
  updateSubmitState();
}

function renderBoard() {
  boardElement.innerHTML = "";
  renderBoardLandmark("START", { x: 14, y: 7 }, "start");
  renderBoardLandmark("FINISH", { x: 84, y: 97 }, "finish");
  renderBoardConnectors();

  BOARD_SPACES.forEach((spaceType, index) => {
    const spaceNumber = index + 1;
    const point = BOARD_PATH_POINTS[index];
    const space = document.createElement("div");
    space.className = `space ${spaceType}`;
    space.setAttribute("aria-label", `${spaceType} space ${spaceNumber}`);
    space.style.left = `${point.x}%`;
    space.style.top = `${point.y}%`;

    const number = document.createElement("span");
    number.className = "space-number";
    number.textContent = spaceNumber;

    const tokenStack = document.createElement("div");
    tokenStack.className = "token-stack";

    players
      .filter((player) => player.position === spaceNumber)
      .forEach((player) => tokenStack.appendChild(createToken(player)));

    space.append(number, tokenStack);
    boardElement.appendChild(space);
  });
}

function renderBoardConnectors() {
  const connectorSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  connectorSvg.classList.add("path-lines");
  connectorSvg.setAttribute("viewBox", "0 0 100 100");
  connectorSvg.setAttribute("preserveAspectRatio", "none");
  connectorSvg.setAttribute("aria-hidden", "true");

  BOARD_PATH_POINTS.forEach((point, index) => {
    const nextPoint = BOARD_PATH_POINTS[index + 1];
    if (!nextPoint) return;

    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.classList.add("path-line");
    path.setAttribute("d", getConnectorPath(point, nextPoint, index));
    connectorSvg.appendChild(path);
  });

  boardElement.appendChild(connectorSvg);
}

function getConnectorPath(point, nextPoint, index) {
  const isRightTurn = index === 5 || index === 17;
  const isLeftTurn = index === 11 || index === 23;

  if (isRightTurn || isLeftTurn) {
    const curveX = isRightTurn ? 94 : 4;
    const curveY = (point.y + nextPoint.y) / 2;
    return `M ${point.x} ${point.y} Q ${curveX} ${curveY} ${nextPoint.x} ${nextPoint.y}`;
  }

  return `M ${point.x} ${point.y} L ${nextPoint.x} ${nextPoint.y}`;
}

function renderBoardLandmark(text, point, type) {
  const landmark = document.createElement("div");
  landmark.className = `board-landmark ${type}`;
  landmark.style.left = `${point.x}%`;
  landmark.style.top = `${point.y}%`;
  landmark.textContent = text;
  boardElement.appendChild(landmark);
}

function renderStandings(container, playerList) {
  container.innerHTML = "";

  [...playerList]
    .sort((a, b) => b.position - a.position || Number(a.id.split("-")[1]) - Number(b.id.split("-")[1]))
    .forEach((player) => {
      const item = document.createElement("li");
      item.className = "standing-item";

      const token = createToken(player);
      const name = document.createElement("span");
      name.className = "player-name";
      name.textContent = player.name;

      const space = document.createElement("span");
      space.className = "player-space";
      space.textContent = player.position >= BOARD_SPACES.length ? "Finished" : `Space ${player.position}`;

      item.append(token, name, space);
      container.appendChild(item);
    });
}

function renderRankingControls() {
  rankingListElement.innerHTML = "";

  players.forEach((_, index) => {
    const row = document.createElement("li");
    row.className = "rank-row";

    const label = document.createElement("label");
    label.className = "rank-label";
    label.setAttribute("for", `rank-${index}`);
    label.textContent = getRankLabel(index);

    const select = document.createElement("select");
    select.className = "rank-select";
    select.id = `rank-${index}`;
    select.dataset.rank = String(index);
    select.required = true;

    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Choose player";
    select.appendChild(placeholder);

    players.forEach((player) => {
      const option = document.createElement("option");
      option.value = player.id;
      option.textContent = player.name;
      select.appendChild(option);
    });

    select.addEventListener("change", updateRankingOptions);
    row.append(label, select);
    rankingListElement.appendChild(row);
  });
}

function updateRankingOptions() {
  const selects = [...rankingListElement.querySelectorAll("select")];
  const selectedIds = selects.map((select) => select.value).filter(Boolean);

  selects.forEach((select) => {
    [...select.options].forEach((option) => {
      option.disabled = Boolean(option.value) && option.value !== select.value && selectedIds.includes(option.value);
    });
  });

  updateSubmitState();
}

function updateSubmitState() {
  submitRoundButton.disabled = !isRankingComplete();
}

function isRankingComplete() {
  const selectedIds = [...rankingListElement.querySelectorAll("select")].map((select) => select.value);
  const uniqueIds = new Set(selectedIds.filter(Boolean));
  return selectedIds.length === players.length && selectedIds.every(Boolean) && uniqueIds.size === players.length;
}

function applyRound() {
  const ranking = [...rankingListElement.querySelectorAll("select")].map((select) => select.value);
  const playerById = new Map(players.map((player) => [player.id, player]));
  const moveSummary = [];
  const finishers = [];

  ranking.forEach((playerId, rankIndex) => {
    const player = playerById.get(playerId);
    const spaces = getAwardForRank(rankIndex);
    const previousPosition = player.position;
    player.position = Math.min(player.position + spaces, BOARD_SPACES.length);
    moveSummary.push(`${player.name} +${spaces} (${previousPosition} -> ${player.position})`);

    if (player.position >= BOARD_SPACES.length) {
      finishers.push({ player, rankIndex });
    }
  });

  if (finishers.length > 0) {
    finishers.sort((a, b) => a.rankIndex - b.rankIndex);
    winner = finishers[0].player;
    showWinner(moveSummary);
    return;
  }

  roundNumber += 1;
  roundSummaryElement.textContent = moveSummary.join(" | ");
  renderGame();
}

function showWinner(moveSummary) {
  winnerTitleElement.textContent = `${winner.name} wins!`;
  winnerDetailsElement.textContent = `They reached space ${BOARD_SPACES.length} in round ${roundNumber}. ${moveSummary.join(" | ")}`;
  renderStandings(finalStandingsElement, players);
  showView(gameOverView);
}

function createToken(player) {
  const token = document.createElement("span");
  token.className = "token";
  token.style.setProperty("--token-color", player.color);
  token.textContent = player.name.replace("Player ", "P");
  token.title = player.name;
  return token;
}

function getAwardForRank(rankIndex) {
  if (rankIndex === 0) return MOVEMENT_AWARDS.first;
  if (rankIndex === 1) return MOVEMENT_AWARDS.second;
  if (rankIndex === 2) return MOVEMENT_AWARDS.third;
  return MOVEMENT_AWARDS.rest;
}

function getRankLabel(rankIndex) {
  if (rankIndex === 0) return "1st";
  if (rankIndex === 1) return "2nd";
  if (rankIndex === 2) return "3rd";
  return `${rankIndex + 1}th`;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}
