import {
  CLEAR_GOAL,
  LEGACY_SAVE_KEY,
  MAX_OFFLINE_SECONDS,
  SAVE_KEY,
  createDefaultState,
  createDefaultUpgrades,
  units,
  upgradeData
} from "./game-data.js";
import {
  clamp,
  formatNumber,
  getArchiveMultiplier,
  getBurstMultiplier,
  getFractalMultiplier,
  getGeneratorGain,
  getHarmonyMultiplier,
  getHarmonyStack,
  getPreviousUnitValue,
  getProductionPerSecond,
  getReserveMultiplier,
  getStreamGain,
  getTierIndex,
  getTotalMultiplier,
  getVisibleMultiplier,
  getSpeedMultiplier
} from "./game-utils.js";

let state = createDefaultState();

const elements = {
  app: document.getElementById("app"),
  numberDisplay: document.getElementById("numberDisplay"),
  perSecondDisplay: document.getElementById("perSecondDisplay"),
  multiplierDisplay: document.getElementById("multiplierDisplay"),
  burstStatusDisplay: document.getElementById("burstStatusDisplay"),
  nextUnitText: document.getElementById("nextUnitText"),
  nextUnitProgress: document.getElementById("nextUnitProgress"),
  clearProgress: document.getElementById("clearProgress"),
  reserveBonusDisplay: document.getElementById("reserveBonusDisplay"),
  archiveBonusDisplay: document.getElementById("archiveBonusDisplay"),
  harmonyBonusDisplay: document.getElementById("harmonyBonusDisplay"),
  tierBonusDisplay: document.getElementById("tierBonusDisplay"),
  totalEarnedDisplay: document.getElementById("totalEarnedDisplay"),
  totalSpentDisplay: document.getElementById("totalSpentDisplay"),
  upgradeGrid: document.getElementById("upgradeGrid"),
  eventLog: document.getElementById("eventLog"),
  messageArea: document.getElementById("messageArea"),
  resetButton: document.getElementById("resetButton")
};

let lastFrameTime = performance.now();
let lastSaveTime = 0;
let toastTimer = 0;

loadGame();
createUpgradeCards();
ensureBootLog();
requestAnimationFrame(gameLoop);

elements.resetButton.addEventListener("click", resetGame);
window.addEventListener("beforeunload", saveGame);

function ensureBootLog() {
  if (state.log.length === 0) {
    addLog("自動生成が始まりました。");
  }
}

function gameLoop(currentTime) {
  const deltaSeconds = Math.min((currentTime - lastFrameTime) / 1000, 0.25);
  lastFrameTime = currentTime;

  const gain = getProductionPerSecond(state) * deltaSeconds;
  state.number += gain;
  state.totalEarned += gain;
  state.maxNumber = Math.max(state.maxNumber, state.number);

  checkMilestones();
  render();

  if (currentTime - lastSaveTime > 2000) {
    saveGame();
    lastSaveTime = currentTime;
  }

  requestAnimationFrame(gameLoop);
}

function createUpgradeCards() {
  elements.upgradeGrid.innerHTML = "";

  Object.keys(upgradeData).forEach((key) => {
    const card = document.createElement("article");
    card.className = "upgrade-card";
    card.id = `${key}Card`;
    card.innerHTML = `
      <h2>${upgradeData[key].name}</h2>
      <div class="upgrade-level" id="${key}Level"></div>
      <p class="upgrade-description" id="${key}Description"></p>
      <div class="upgrade-meta" id="${key}Effect"></div>
      <div class="upgrade-cost" id="${key}Cost"></div>
      <button class="${key === "burst" ? "burst-button" : "upgrade-button"}" id="${key}Button" type="button"></button>
    `;
    elements.upgradeGrid.appendChild(card);

    const button = document.getElementById(`${key}Button`);
    if (key === "burst") {
      button.addEventListener("click", activateBurst);
    } else {
      button.addEventListener("click", () => buyUpgrade(key));
    }
  });
}

function buyUpgrade(key) {
  const data = upgradeData[key];
  const level = state.upgrades[key];
  const cost = data.cost(level);

  if (state.number < cost || state.maxNumber < data.unlockAt) {
    return;
  }

  state.number -= cost;
  state.totalSpent += cost;
  state.upgrades[key] += 1;
  addLog(`${data.name} を購入しました。`);
  showToast(`${data.name} 強化完了`);
  animateElement(`${key}Card`);
  saveGame();
}

function activateBurst() {
  const now = Date.now();

  if (state.maxNumber < upgradeData.burst.unlockAt || now < state.burstCooldownEndsAt || now < state.burstEndsAt) {
    return;
  }

  state.burstEndsAt = now + 20000;
  state.burstCooldownEndsAt = now + 80000;
  addLog("Burst Mode が発動しました。20秒間 x2 です。");
  showToast("Burst Mode 発動");
  saveGame();
}

function render() {
  elements.numberDisplay.textContent = formatNumber(state.number);
  elements.perSecondDisplay.textContent = `+${formatNumber(getProductionPerSecond(state))} /s`;
  elements.multiplierDisplay.textContent = `x${formatNumber(getVisibleMultiplier(state))}`;

  renderDerivedStats();
  renderProgress();
  renderBurstStatus();
  renderUpgrades();
  renderLog();

  document.body.classList.toggle("bursting", Date.now() < state.burstEndsAt);
  elements.app.classList.toggle("cleared", state.clearShown);
}

function renderDerivedStats() {
  elements.reserveBonusDisplay.textContent = `x${formatNumber(getReserveMultiplier(state))}`;
  elements.archiveBonusDisplay.textContent = `x${formatNumber(getArchiveMultiplier(state))}`;
  elements.harmonyBonusDisplay.textContent = `x${formatNumber(getHarmonyMultiplier(state))} (${getHarmonyStack(state.upgrades)} stack)`;
  elements.tierBonusDisplay.textContent = `x${formatNumber(getFractalMultiplier(state))} (${getTierIndex(state.maxNumber)} tier)`;
  elements.totalEarnedDisplay.textContent = formatNumber(state.totalEarned);
  elements.totalSpentDisplay.textContent = formatNumber(state.totalSpent);
}

function renderProgress() {
  const nextUnit = units.find((unit) => state.number < unit.value) || units[units.length - 1];
  const previousUnitValue = getPreviousUnitValue(state.number);
  const progress = (state.number - previousUnitValue) / (nextUnit.value - previousUnitValue);
  const clearProgress = Math.min(state.number / CLEAR_GOAL, 1);

  elements.nextUnitText.textContent = formatNumber(nextUnit.value);
  elements.nextUnitProgress.style.width = `${clamp(progress, 0, 1) * 100}%`;
  elements.clearProgress.style.width = `${clearProgress * 100}%`;
}

function renderBurstStatus() {
  const now = Date.now();

  if (state.maxNumber < upgradeData.burst.unlockAt) {
    elements.burstStatusDisplay.textContent = "Unlock at 1.00M";
    return;
  }

  if (now < state.burstEndsAt) {
    elements.burstStatusDisplay.textContent = `${Math.ceil((state.burstEndsAt - now) / 1000)}s left`;
    return;
  }

  if (now < state.burstCooldownEndsAt) {
    elements.burstStatusDisplay.textContent = `${Math.ceil((state.burstCooldownEndsAt - now) / 1000)}s cooldown`;
    return;
  }

  elements.burstStatusDisplay.textContent = "Ready";
}

function renderUpgrades() {
  Object.keys(upgradeData).forEach((key) => {
    const data = upgradeData[key];
    const card = document.getElementById(`${key}Card`);
    const level = document.getElementById(`${key}Level`);
    const description = document.getElementById(`${key}Description`);
    const effect = document.getElementById(`${key}Effect`);
    const cost = document.getElementById(`${key}Cost`);
    const button = document.getElementById(`${key}Button`);
    const unlocked = state.maxNumber >= data.unlockAt;

    card.classList.toggle("locked", !unlocked);
    description.textContent = unlocked ? data.description : `${formatNumber(data.unlockAt)} Number 到達で解放`;

    if (key === "burst") {
      renderBurstCard(level, effect, cost, button, unlocked);
      return;
    }

    const currentLevel = state.upgrades[key];
    const nextCost = data.cost(currentLevel);

    level.textContent = `Level ${currentLevel}`;
    effect.textContent = getUpgradeEffectText(key, currentLevel);
    cost.textContent = `Cost: ${formatNumber(nextCost)}`;
    button.textContent = unlocked ? "Buy Upgrade" : "Locked";
    button.disabled = !unlocked || state.number < nextCost;
  });
}

function renderBurstCard(level, effect, cost, button, unlocked) {
  const now = Date.now();
  const active = now < state.burstEndsAt;
  const coolingDown = now < state.burstCooldownEndsAt && !active;

  level.textContent = active ? "Active" : "Temporary x2";
  effect.textContent = "Duration 20s / Cooldown 60s";
  cost.textContent = "Cost: Free";
  button.classList.toggle("active", active);

  if (!unlocked) {
    button.textContent = "Locked";
    button.disabled = true;
  } else if (active) {
    button.textContent = `${Math.ceil((state.burstEndsAt - now) / 1000)}s Active`;
    button.disabled = true;
  } else if (coolingDown) {
    button.textContent = `${Math.ceil((state.burstCooldownEndsAt - now) / 1000)}s Cooldown`;
    button.disabled = true;
  } else {
    button.textContent = "Activate Burst";
    button.disabled = false;
  }
}

function getUpgradeEffectText(key, level) {
  if (key === "generator") {
    return `Base +${formatNumber(getGeneratorGain(level + 1) - getGeneratorGain(level))} /s`;
  }

  if (key === "speed") {
    return `Speed x${formatNumber(getSpeedMultiplier({ speed: 1 }))}`;
  }

  if (key === "multiplier") {
    return `Total x${formatNumber(getTotalMultiplier({ multiplier: 1 }))}`;
  }

  if (key === "stream") {
    return `Stream +${formatNumber(getStreamGain(state.upgrades, level + 1) - getStreamGain(state.upgrades, level))} /s`;
  }

  if (key === "vault") {
    return "Reserve bonus stronger";
  }

  if (key === "archive") {
    return "Spent Number feeds multiplier";
  }

  if (key === "harmony") {
    return "Balanced levels give extra multiplier";
  }

  return "Higher unit tiers become more valuable";
}

function checkMilestones() {
  units.forEach((unit, index) => {
    if (state.maxNumber >= unit.value && state.highestUnitIndex < index) {
      state.highestUnitIndex = index;
      addLog(`${unit.label} 単位に到達しました。`);
      showToast(`新しい単位: ${unit.label}`);
    }
  });

  Object.keys(upgradeData).forEach((key) => {
    const data = upgradeData[key];
    if (data.unlockAt > 0 && state.maxNumber >= data.unlockAt && !state.unlockedKeys.includes(key)) {
      state.unlockedKeys.push(key);
      addLog(`${data.name} が解放されました。`);
      showToast(`${data.name} unlocked`);
    }
  });

  if (!state.clearShown && state.maxNumber >= CLEAR_GOAL) {
    state.clearShown = true;
    addLog("クリア目標に到達しました。");
    showToast("数字が宇宙まで自動で育ちました！");
  }
}

function addLog(message) {
  const time = new Date().toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" });
  state.log.unshift(`[${time}] ${message}`);
  state.log = state.log.slice(0, 10);
}

function renderLog() {
  elements.eventLog.innerHTML = state.log.map((item) => `<li>${item}</li>`).join("");
}

function showToast(message) {
  elements.messageArea.innerHTML = `<div class="toast">${message}</div>`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    elements.messageArea.innerHTML = "";
  }, 3200);
}

function animateElement(id) {
  const element = document.getElementById(id);
  element.classList.remove("pop");
  void element.offsetWidth;
  element.classList.add("pop");
}

function saveGame() {
  const saveData = {
    ...state,
    savedAt: Date.now()
  };
  localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
}

function loadGame() {
  const savedText = localStorage.getItem(SAVE_KEY) || localStorage.getItem(LEGACY_SAVE_KEY);

  if (!savedText) {
    return;
  }

  try {
    const saved = JSON.parse(savedText);
    state = {
      ...createDefaultState(),
      ...saved,
      upgrades: {
        ...createDefaultUpgrades(),
        ...(saved.upgrades || {})
      },
      unlockedKeys: Array.isArray(saved.unlockedKeys) ? saved.unlockedKeys : [],
      log: Array.isArray(saved.log) ? saved.log : []
    };

    const offlineSeconds = clamp((Date.now() - (saved.savedAt || Date.now())) / 1000, 0, MAX_OFFLINE_SECONDS);
    const offlineGain = getProductionPerSecond(state) * offlineSeconds;
    if (offlineGain > 0) {
      state.number += offlineGain;
      state.totalEarned += offlineGain;
      state.maxNumber = Math.max(state.maxNumber, state.number);
      addLog(`オフライン中に ${formatNumber(offlineGain)} 増えました。`);
    }
  } catch (error) {
    console.warn("Save data could not be loaded.", error);
    state = createDefaultState();
  }
}

function resetGame() {
  const confirmed = window.confirm("セーブデータをリセットしますか？");
  if (!confirmed) {
    return;
  }

  localStorage.removeItem(SAVE_KEY);
  localStorage.removeItem(LEGACY_SAVE_KEY);
  state = createDefaultState();
  addLog("リセットしました。自動生成を再開します。");
  showToast("Reset complete");
  saveGame();
}
