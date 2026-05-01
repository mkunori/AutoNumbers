import { primaryUpgradeKeys, units } from "./game-data.js";

export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export function formatNumber(value) {
  if (!Number.isFinite(value)) {
    return "Infinity";
  }

  if (value < 1000) {
    return value < 100 ? value.toFixed(1).replace(".0", "") : Math.floor(value).toLocaleString("en-US");
  }

  for (let index = units.length - 1; index >= 0; index -= 1) {
    const unit = units[index];
    if (value >= unit.value) {
      return `${(value / unit.value).toFixed(2)}${unit.label}`;
    }
  }

  return Math.floor(value).toLocaleString("en-US");
}

export function getPreviousUnitValue(stateNumber) {
  const nextUnit = units.find((unit) => stateNumber < unit.value) || units[units.length - 1];
  const previous = [...units].reverse().find((unit) => unit.value < nextUnit.value && stateNumber >= unit.value);
  return previous ? previous.value : 0;
}

export function getGeneratorGain(level) {
  return level * 1.15 + Math.pow(level, 1.35) * 0.5;
}

export function getTotalUpgradeLevels(upgrades) {
  return primaryUpgradeKeys.reduce((sum, key) => sum + upgrades[key], 0);
}

export function getStreamGain(upgrades, level) {
  const supportWeight = getTotalUpgradeLevels(upgrades) - upgrades.stream;
  return level * (1.9 + supportWeight * 0.13);
}

export function getBaseProduction(upgrades) {
  return 1 + getGeneratorGain(upgrades.generator) + getStreamGain(upgrades, upgrades.stream);
}

export function getSpeedMultiplier(upgrades) {
  return Math.pow(1.22, upgrades.speed);
}

export function getTotalMultiplier(upgrades) {
  return Math.pow(1.85, upgrades.multiplier);
}

export function getReserveMultiplier(state) {
  const strength = 0.028 + state.upgrades.vault * 0.027;
  return 1 + Math.log10(state.number + 1) * strength;
}

export function getArchiveMultiplier(state) {
  const strength = 0.035 + state.upgrades.archive * 0.022;
  return 1 + Math.log10(state.totalSpent + 1) * strength;
}

export function getHarmonyStack(upgrades) {
  return Math.min(...primaryUpgradeKeys.map((key) => upgrades[key]));
}

export function getHarmonyMultiplier(state) {
  const stack = getHarmonyStack(state.upgrades);
  const strength = 0.055 + state.upgrades.harmony * 0.018;
  return 1 + stack * strength;
}

export function getTierIndex(maxNumber) {
  let index = 0;
  units.forEach((unit, unitIndex) => {
    if (maxNumber >= unit.value) {
      index = unitIndex + 1;
    }
  });
  return index;
}

export function getFractalMultiplier(state) {
  const strength = 0.09 + state.upgrades.fractal * 0.028;
  return 1 + getTierIndex(state.maxNumber) * strength;
}

export function getBurstMultiplier(state) {
  return Date.now() < state.burstEndsAt ? 2 : 1;
}

export function getProductionPerSecond(state) {
  return getBaseProduction(state.upgrades)
    * getSpeedMultiplier(state.upgrades)
    * getTotalMultiplier(state.upgrades)
    * getReserveMultiplier(state)
    * getArchiveMultiplier(state)
    * getHarmonyMultiplier(state)
    * getFractalMultiplier(state)
    * getBurstMultiplier(state);
}

export function getVisibleMultiplier(state) {
  return getSpeedMultiplier(state.upgrades)
    * getTotalMultiplier(state.upgrades)
    * getReserveMultiplier(state)
    * getArchiveMultiplier(state)
    * getHarmonyMultiplier(state)
    * getFractalMultiplier(state)
    * getBurstMultiplier(state);
}
