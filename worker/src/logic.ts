import type { BattlePassDoc } from "./types";

export function addStars(pass: BattlePassDoc, stars: number): void {
  pass.totalStarsEarned += stars;
  pass.currentStars += stars;

  while (pass.currentStars >= pass.starsPerLevel && pass.currentLevel < pass.maxLevel) {
    pass.currentStars -= pass.starsPerLevel;
    pass.currentLevel += 1;
  }

  if (pass.currentLevel >= pass.maxLevel) {
    pass.currentLevel = pass.maxLevel;
    pass.currentStars = pass.starsPerLevel;
  }
}

export function normalizeRewardIcon(icon: unknown): string {
  if (typeof icon !== "string" || !icon.trim()) {
    return "🎁";
  }
  return icon;
}
