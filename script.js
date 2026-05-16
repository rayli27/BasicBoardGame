// Fiddle-friendly game knobs.
const BOARD_SPACES = [
  "blue", "blue", "red", "blue", "green", "blue", "blue", "red", "blue", "blue",
  "green", "blue", "blue", "red", "blue", "blue", "green", "blue", "red", "blue",
  "blue", "blue", "green", "blue", "red", "blue", "blue", "green", "blue", "blue"
];

const MOVEMENT_AWARDS = {
  first: 6,
  second: 4,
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

const PLAYER_PRESETS = [
  { name: "Purple", color: "#7c3aed", label: "P" },
  { name: "Orange", color: "#f97316", label: "O" },
  { name: "Pink", color: "#db2777", label: "PK" },
  { name: "Cyan", color: "#0891b2", label: "C" },
  { name: "Lime", color: "#84cc16", label: "L" },
  { name: "Amber", color: "#d97706", label: "A" },
  { name: "Indigo", color: "#4f46e5", label: "I" },
  { name: "Slate", color: "#475569", label: "S" }
];

const setupView = document.querySelector("#setupView");
const gameView = document.querySelector("#gameView");
const gameOverView = document.querySelector("#gameOverView");
const setupForm = document.querySelector("#setupForm");
const playerCountInput = document.querySelector("#playerCount");
const boardElement = document.querySelector("#board");
const rankingListElement = document.querySelector("#rankingList");
const playerChoicesElement = document.querySelector("#playerChoices");
const roundForm = document.querySelector("#roundForm");
const submitRoundButton = document.querySelector("#submitRound");
const undoRankButton = document.querySelector("#undoRank");
const clearRanksButton = document.querySelector("#clearRanks");
const nextActivityButton = document.querySelector("#nextActivity");
const finishGameButton = document.querySelector("#finishGame");
const finishersListElement = document.querySelector("#finishersList");
const roundNumberElement = document.querySelector("#roundNumber");
const resetGameButton = document.querySelector("#resetGame");
const playAgainButton = document.querySelector("#playAgain");
const winnerTitleElement = document.querySelector("#winnerTitle");
const winnerDetailsElement = document.querySelector("#winnerDetails");
const finalStandingsElement = document.querySelector("#finalStandings");
const welcomeModal = document.querySelector("#welcomeModal");
const closeWelcomeButton = document.querySelector("#closeWelcome");
const spotModal = document.querySelector("#spotModal");
const spotModalPanel = document.querySelector("#spotModalPanel");
const spotEyebrowElement = document.querySelector("#spotEyebrow");
const spotTitleElement = document.querySelector("#spotTitle");
const spotMessageElement = document.querySelector("#spotMessage");
const continueSpotButton = document.querySelector("#continueSpot");

let players = [];
let roundNumber = 1;
let winner = null;
let selectedRanking = [];
let isMoving = false;
let isBetweenActivities = false;
let finishOrder = [];
let resolveSpotPopup = null;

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
closeWelcomeButton.addEventListener("click", hideWelcomeModal);
continueSpotButton.addEventListener("click", closeSpotPopup);
undoRankButton.addEventListener("click", undoLastRank);
clearRanksButton.addEventListener("click", clearRanking);
nextActivityButton.addEventListener("click", startNextActivity);
finishGameButton.addEventListener("click", finishGame);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    hideWelcomeModal();
  }
});

function startGame(playerCount) {
  const selectedPresets = PLAYER_PRESETS.slice(0, playerCount);
  players = Array.from({ length: playerCount }, (_, index) => ({
    id: `player-${index + 1}`,
    name: selectedPresets[index].name,
    color: selectedPresets[index].color,
    label: selectedPresets[index].label,
    finishOrder: null,
    position: 0
  }));

  roundNumber = 1;
  winner = null;
  selectedRanking = [];
  isMoving = false;
  isBetweenActivities = false;
  finishOrder = [];
  showView(gameView);
  renderGame();
  showWelcomeModal();
}

function showSetup() {
  hideWelcomeModal();
  hideSpotPopup();
  showView(setupView);
}

function showView(activeView) {
  [setupView, gameView, gameOverView].forEach((view) => {
    view.classList.toggle("hidden", view !== activeView);
  });
  document.body.classList.toggle("game-active", activeView === gameView);
}

function showWelcomeModal() {
  welcomeModal.classList.remove("hidden");
  closeWelcomeButton.focus();
}

function hideWelcomeModal() {
  welcomeModal.classList.add("hidden");
}

function showSpotPopup(player, spotType) {
  const details = getSpotDetails(spotType);

  spotModalPanel.className = `modal-panel spot-modal-panel ${spotType}`;
  spotEyebrowElement.textContent = `${player.name} landed on`;
  spotTitleElement.textContent = details.title;
  spotMessageElement.textContent = details.message;
  spotModal.classList.remove("hidden");
  continueSpotButton.focus();

  return new Promise((resolve) => {
    resolveSpotPopup = resolve;
  });
}

function closeSpotPopup() {
  if (!resolveSpotPopup) return;

  hideSpotPopup();
  resolveSpotPopup();
  resolveSpotPopup = null;
}

function hideSpotPopup() {
  spotModal.classList.add("hidden");
}

function getSpotDetails(spotType) {
  if (spotType === "red") {
    return {
      title: "Bad Spot",
      message: "Uh oh. This is a challenge spot."
    };
  }

  if (spotType === "green") {
    return {
      title: "Reward Spot",
      message: "Nice landing. This is a reward spot."
    };
  }

  if (spotType === "finish") {
    return {
      title: "Finish!",
      message: "They made it to the end of the board."
    };
  }

  return {
    title: "Blue Spot",
    message: "Nothing happens here. Stay ready for the next activity."
  };
}

function renderGame() {
  roundNumberElement.textContent = String(roundNumber);
  renderBoard();
  renderRankingControls();
  renderFinishers();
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

  playerList.forEach((player) => {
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
  playerChoicesElement.innerHTML = "";

  roundForm.classList.toggle("between-activities", isBetweenActivities);
  nextActivityButton.classList.toggle("hidden", !isBetweenActivities);
  const activePlayers = getActivePlayers();

  activePlayers.forEach((_, index) => {
    const rankedPlayer = players.find((player) => player.id === selectedRanking[index]);
    const row = document.createElement("li");
    row.className = rankedPlayer ? "rank-row filled" : "rank-row";
    row.textContent = rankedPlayer ? `${getRankLabel(index)} ${rankedPlayer.name}` : `${getRankLabel(index)} click a player`;
    rankingListElement.appendChild(row);
  });

  activePlayers.forEach((player) => {
    const selectedIndex = selectedRanking.indexOf(player.id);

    const choice = document.createElement("button");
    choice.type = "button";
    choice.className = "player-choice";
    choice.dataset.selected = String(selectedIndex >= 0);
    choice.disabled = selectedIndex >= 0;
    choice.style.setProperty("--token-color", player.color);
    choice.innerHTML = selectedIndex >= 0
      ? `<span>${getRankLabel(selectedIndex)}</span>${player.name}`
      : `<span>${getRankLabel(selectedRanking.length)}</span>${player.name}`;
    choice.addEventListener("click", () => selectPlayerForRank(player.id));
    playerChoicesElement.appendChild(choice);
  });
}

function renderFinishers() {
  finishersListElement.innerHTML = "";

  finishOrder.forEach((playerId) => {
    const player = players.find((candidate) => candidate.id === playerId);
    if (!player) return;

    const item = document.createElement("li");
    item.innerHTML = `<span class="finisher-token" style="--token-color: ${player.color}">${player.label}</span>${player.name}`;
    finishersListElement.appendChild(item);
  });

  if (finishOrder.length === 0) {
    const item = document.createElement("li");
    item.className = "empty-finisher";
    item.textContent = "No finishers yet";
    finishersListElement.appendChild(item);
  }
}

function selectPlayerForRank(playerId) {
  if (isMoving || isBetweenActivities) return;
  if (selectedRanking.includes(playerId) || selectedRanking.length >= players.length) return;
  selectedRanking.push(playerId);
  renderRankingControls();
  updateSubmitState();
}

function undoLastRank() {
  if (isMoving || isBetweenActivities) return;
  selectedRanking.pop();
  renderRankingControls();
  updateSubmitState();
}

function clearRanking() {
  if (isMoving || isBetweenActivities) return;
  selectedRanking = [];
  renderRankingControls();
  updateSubmitState();
}

function updateSubmitState() {
  submitRoundButton.disabled = isMoving || isBetweenActivities || !isRankingComplete();
  undoRankButton.disabled = isMoving || isBetweenActivities || selectedRanking.length === 0;
  clearRanksButton.disabled = isMoving || isBetweenActivities || selectedRanking.length === 0;
  finishGameButton.disabled = isMoving;
  playerChoicesElement.querySelectorAll("button").forEach((button) => {
    button.disabled = isMoving || isBetweenActivities || button.dataset.selected === "true";
  });
}

function isRankingComplete() {
  const activePlayers = getActivePlayers();
  return activePlayers.length > 0 && selectedRanking.length === activePlayers.length && new Set(selectedRanking).size === activePlayers.length;
}

async function applyRound() {
  isMoving = true;
  updateSubmitState();

  const ranking = [...selectedRanking];
  const playerById = new Map(players.map((player) => [player.id, player]));

  for (const [rankIndex, playerId] of ranking.entries()) {
    const player = playerById.get(playerId);
    const spaces = getAwardForRank(rankIndex);
    const targetPosition = Math.min(player.position + spaces, BOARD_SPACES.length);

    while (player.position < targetPosition) {
      player.position += 1;
      renderBoard();
      await wait(260);
    }

    if (player.position >= BOARD_SPACES.length) {
      await showSpotPopup(player, "finish");
      recordFinisher(player);
    }

    if (player.position < BOARD_SPACES.length) {
      await showSpotPopup(player, BOARD_SPACES[player.position - 1]);
    }
  }

  renderFinishers();

  if (getActivePlayers().length === 0) {
    isMoving = false;
    finishGame();
    return;
  }

  isMoving = false;
  selectedRanking = [];
  isBetweenActivities = true;
  renderRankingControls();
  updateSubmitState();
  nextActivityButton.focus();
}

function startNextActivity() {
  roundNumber += 1;
  selectedRanking = [];
  isBetweenActivities = false;
  renderGame();
}

function recordFinisher(player) {
  if (player.finishOrder !== null) return;

  player.finishOrder = finishOrder.length + 1;
  finishOrder.push(player.id);
}

function getActivePlayers() {
  return players.filter((player) => player.finishOrder === null);
}

function finishGame() {
  if (isMoving) return;

  hideWelcomeModal();
  hideSpotPopup();
  winner = getFinalStandings()[0] || null;
  winnerTitleElement.textContent = winner ? `${winner.name} wins!` : "Final Results";
  winnerDetailsElement.textContent = finishOrder.length === players.length
    ? `Everyone reached the finish after activity ${roundNumber}.`
    : `Game ended after activity ${roundNumber}.`;
  renderFinalStandings(finalStandingsElement);
  showView(gameOverView);
}

function getFinalStandings() {
  return [...players].sort((a, b) => {
    if (a.finishOrder !== null && b.finishOrder !== null) return a.finishOrder - b.finishOrder;
    if (a.finishOrder !== null) return -1;
    if (b.finishOrder !== null) return 1;
    return b.position - a.position || Number(a.id.split("-")[1]) - Number(b.id.split("-")[1]);
  });
}

function renderFinalStandings(container) {
  renderStandings(container, getFinalStandings());
}

function createToken(player) {
  const token = document.createElement("span");
  token.className = "token";
  token.style.setProperty("--token-color", player.color);
  token.textContent = player.label;
  token.title = player.name;
  return token;
}

function wait(milliseconds) {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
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
