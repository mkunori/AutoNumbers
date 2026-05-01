export const SAVE_KEY = "autoNumbersSaveV2";
export const LEGACY_SAVE_KEY = "autoNumbersSaveV1";
export const CLEAR_GOAL = 1e15;
export const MAX_OFFLINE_SECONDS = 2 * 60 * 60;

export const units = [
  { value: 1e3, label: "K" },
  { value: 1e6, label: "M" },
  { value: 1e9, label: "B" },
  { value: 1e12, label: "T" },
  { value: 1e15, label: "Qa" },
  { value: 1e18, label: "Qi" }
];

export const upgradeData = {
  generator: {
    name: "Generator Level",
    unlockAt: 0,
    type: "buy",
    description: "基本生成量を増やします。土台として安定して効きます。",
    cost(level) {
      return 12 * Math.pow(1.35, level);
    }
  },
  speed: {
    name: "Speed Boost",
    unlockAt: 100,
    type: "buy",
    description: "生成速度を倍率で押し上げます。序盤から中盤のテンポ役です。",
    cost(level) {
      return 120 * Math.pow(1.58, level);
    }
  },
  multiplier: {
    name: "Multiplier",
    unlockAt: 10000,
    type: "buy",
    description: "全体倍率を一気に伸ばします。高価ですが気持ちよく効きます。",
    cost(level) {
      return 10000 * Math.pow(3.45, level);
    }
  },
  stream: {
    name: "Stream Engine",
    unlockAt: 250,
    type: "buy",
    description: "他の強化レベルが高いほど大きくなる加算生成を得ます。",
    cost(level) {
      return 420 * Math.pow(1.82, level);
    }
  },
  vault: {
    name: "Reserve Tank",
    unlockAt: 2000,
    type: "buy",
    description: "手元に Number を残しておくほど強くなる保持ボーナスを強化します。",
    cost(level) {
      return 3800 * Math.pow(2.2, level);
    }
  },
  archive: {
    name: "Archive Node",
    unlockAt: 50000,
    type: "buy",
    description: "これまでに使った Number を記録し、長期的な倍率へ変換します。",
    cost(level) {
      return 100000 * Math.pow(2.62, level);
    }
  },
  harmony: {
    name: "Harmony Lens",
    unlockAt: 200000,
    type: "buy",
    description: "複数の強化を均等に育てるほど効くバランス型ボーナスです。",
    cost(level) {
      return 360000 * Math.pow(3, level);
    }
  },
  fractal: {
    name: "Fractal Core",
    unlockAt: 5000000,
    type: "buy",
    description: "到達している数値の単位が高いほど全体倍率を押し上げます。",
    cost(level) {
      return 12000000 * Math.pow(3.45, level);
    }
  },
  burst: {
    name: "Burst Mode",
    unlockAt: 1e6,
    type: "action",
    description: "20秒間だけ生成量が2倍になります。発動後は60秒のクールダウンです。"
  }
};

export const primaryUpgradeKeys = [
  "generator",
  "speed",
  "multiplier",
  "stream",
  "vault",
  "archive",
  "harmony",
  "fractal"
];

export function createDefaultUpgrades() {
  const upgrades = {};
  Object.keys(upgradeData).forEach((key) => {
    if (upgradeData[key].type === "buy") {
      upgrades[key] = 0;
    }
  });
  return upgrades;
}

export function createDefaultState() {
  return {
    number: 0,
    maxNumber: 0,
    totalEarned: 0,
    totalSpent: 0,
    upgrades: createDefaultUpgrades(),
    burstEndsAt: 0,
    burstCooldownEndsAt: 0,
    clearShown: false,
    highestUnitIndex: -1,
    unlockedKeys: [],
    log: []
  };
}
