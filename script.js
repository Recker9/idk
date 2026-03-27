const elementData = {
  water: {
    title: "Water Mage",
    tip: "Fluid combos and heavy sustain.",
    color: "#49bbff",
    moves: [
      { name: "Tidal Slash", cost: 18, damage: 16, text: "A spinning wave tears through the arena." },
      { name: "Ice Spear", cost: 22, damage: 22, text: "Frozen shards pierce the enemy guard." },
      { name: "Mist Heal", cost: 16, damage: -14, text: "Restorative mist recovers your mana reserves." },
      { name: "Maelstrom", cost: 34, damage: 36, text: "A crushing whirlpool detonates at center stage." }
    ]
  },
  earth: {
    title: "Earth Sage",
    tip: "Defensive power and devastating impact.",
    color: "#9bbf52",
    moves: [
      { name: "Stone Fist", cost: 14, damage: 15, text: "A rocky uppercut cracks the battleground." },
      { name: "Thorn Cage", cost: 19, damage: 20, text: "Vines and spikes lock down the target." },
      { name: "Gaia Guard", cost: 16, damage: -12, text: "Earthen energy reinforces your reserves." },
      { name: "Seismic Rupture", cost: 33, damage: 38, text: "Massive tectonic force erupts beneath the foe." }
    ]
  },
  fire: {
    title: "Fire Adept",
    tip: "Fast pressure and explosive burst damage.",
    color: "#ff7d45",
    moves: [
      { name: "Blaze Jab", cost: 13, damage: 14, text: "Rapid flames strike in a chain combo." },
      { name: "Phoenix Kick", cost: 20, damage: 23, text: "A burning dive kick scorches the enemy." },
      { name: "Ember Draw", cost: 17, damage: -10, text: "Absorb embers to refill your mana." },
      { name: "Inferno Burst", cost: 35, damage: 40, text: "A roaring explosion engulfs the battlefield." }
    ]
  },
  air: {
    title: "Air Oracle",
    tip: "Mobility, disruption, and crit-like bursts.",
    color: "#9ea7ff",
    moves: [
      { name: "Gale Cut", cost: 14, damage: 15, text: "Razor winds cut from every direction." },
      { name: "Sky Crash", cost: 21, damage: 24, text: "Aerial force slams the target backward." },
      { name: "Windflow", cost: 15, damage: -13, text: "Calm currents restore your focus." },
      { name: "Tempest Core", cost: 34, damage: 39, text: "A violent cyclone detonates in place." }
    ]
  }
};

const screens = {
  menu: document.getElementById("menu-screen"),
  battle: document.getElementById("battle-screen")
};

const state = {
  element: null,
  mana: 100,
  enemyHp: 100,
  locked: false
};

const movesWrap = document.getElementById("moves");
const playerElement = document.getElementById("player-element");
const battleTip = document.getElementById("battle-tip");
const combatLog = document.getElementById("combat-log");
const manaBar = document.getElementById("mana-bar");
const hpBar = document.getElementById("hp-bar");
const playerNode = document.getElementById("player");
const enemyNode = document.getElementById("enemy");
const arena = document.getElementById("arena");
const moveTemplate = document.getElementById("move-template");

const clamp = (num, min, max) => Math.min(Math.max(num, min), max);

function setScreen(next) {
  Object.values(screens).forEach((screen) => screen.classList.remove("active"));
  screens[next].classList.add("active");
}

function resetBattle() {
  state.mana = 100;
  state.enemyHp = 100;
  state.locked = false;
  combatLog.textContent = "Pick a move to start the duel.";
  renderBars();
}

function renderBars() {
  manaBar.style.width = `${state.mana}%`;
  hpBar.style.width = `${state.enemyHp}%`;
}

function setLog(text) {
  combatLog.textContent = text;
}

function spawnEffect(color) {
  const effect = document.createElement("div");
  effect.className = "effect";
  effect.style.background = `radial-gradient(circle, ${color}, transparent 72%)`;
  arena.appendChild(effect);
  setTimeout(() => effect.remove(), 650);
}

function animateCast(move) {
  playerNode.classList.add("cast");
  enemyNode.classList.add("hit");
  spawnEffect(elementData[state.element].color);
  setLog(`${move.name}! ${move.text}`);
  setTimeout(() => {
    playerNode.classList.remove("cast");
    enemyNode.classList.remove("hit");
  }, 420);
}

function enemyTurn() {
  if (state.enemyHp <= 0) {
    setLog("Victory! The Warden is defeated. Choose another element for a rematch.");
    state.locked = true;
    refreshMoveButtons();
    return;
  }

  const backlash = Math.floor(Math.random() * 13) + 7;
  state.mana = clamp(state.mana - backlash, 0, 100);
  renderBars();

  if (state.mana === 0) {
    setLog("You are out of mana! Change element and challenge again.");
    state.locked = true;
    refreshMoveButtons();
    return;
  }

  setLog(`${combatLog.textContent} Enemy counters for ${backlash} mana damage.`);
  refreshMoveButtons();
}

function executeMove(move) {
  if (state.locked) return;
  if (state.mana < move.cost) {
    setLog(`Not enough mana for ${move.name}.`);
    return;
  }

  state.mana = clamp(state.mana - move.cost, 0, 100);

  if (move.damage < 0) {
    state.mana = clamp(state.mana + Math.abs(move.damage), 0, 100);
  } else {
    state.enemyHp = clamp(state.enemyHp - move.damage, 0, 100);
  }

  renderBars();
  animateCast(move);
  refreshMoveButtons();

  setTimeout(enemyTurn, 520);
}

function refreshMoveButtons() {
  [...movesWrap.querySelectorAll("button")].forEach((button) => {
    const cost = Number(button.dataset.cost);
    button.disabled = state.locked || cost > state.mana;
  });
}

function renderMoves(elementKey) {
  movesWrap.innerHTML = "";
  const config = elementData[elementKey];

  config.moves.forEach((move) => {
    const node = moveTemplate.content.firstElementChild.cloneNode(true);
    node.querySelector(".move-name").textContent = move.name;
    node.querySelector(".move-meta").textContent = `Cost ${move.cost} • ${
      move.damage < 0 ? "Restore" : "Damage"
    } ${Math.abs(move.damage)}`;
    node.dataset.cost = String(move.cost);
    node.addEventListener("click", () => executeMove(move));
    movesWrap.appendChild(node);
  });

  refreshMoveButtons();
}

function chooseElement(elementKey) {
  state.element = elementKey;
  playerElement.textContent = elementData[elementKey].title;
  battleTip.textContent = elementData[elementKey].tip;
  resetBattle();
  renderMoves(elementKey);
  setScreen("battle");
}

document.getElementById("element-grid").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-element]");
  if (!button) return;
  chooseElement(button.dataset.element);
});

document.getElementById("back-btn").addEventListener("click", () => {
  setScreen("menu");
});
