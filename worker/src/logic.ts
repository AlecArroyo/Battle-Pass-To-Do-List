import type { BattlePassDoc, StreakDoc } from "./types";

const MS_PER_DAY = 86_400_000;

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

export function toUtcDayNumber(date: Date): number {
  return Math.floor(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / MS_PER_DAY
  );
}

export function computeEffectiveStreak(
  doc: StreakDoc,
  now: Date = new Date()
): { currentStreak: number; bestStreak: number; checkedInToday: boolean } {
  const storedBest = Number.isFinite(doc.bestStreak) ? doc.bestStreak : 0;

  if (doc.mode === "checkin") {
    if (!doc.lastCheckInAt) {
      const current = Number.isFinite(doc.currentStreak) ? Math.max(0, doc.currentStreak) : 0;
      return {
        currentStreak: current,
        bestStreak: Math.max(storedBest, current),
        checkedInToday: false,
      };
    }

    const diffDays = toUtcDayNumber(now) - toUtcDayNumber(doc.lastCheckInAt);
    if (diffDays <= 0) {
      const current = Math.max(0, doc.currentStreak || 0);
      return {
        currentStreak: current,
        bestStreak: Math.max(storedBest, current),
        checkedInToday: true,
      };
    }
    if (diffDays === 1) {
      const current = Math.max(0, doc.currentStreak || 0);
      return {
        currentStreak: current,
        bestStreak: Math.max(storedBest, current),
        checkedInToday: false,
      };
    }
    return {
      currentStreak: 0,
      bestStreak: storedBest,
      checkedInToday: false,
    };
  }

  // Modo automático por fecha (startedAt)
  const elapsed = Math.max(0, toUtcDayNumber(now) - toUtcDayNumber(doc.startedAt));
  return {
    currentStreak: elapsed,
    bestStreak: Math.max(storedBest, elapsed),
    checkedInToday: false,
  };
}

export function applyStreakCheckIn(doc: StreakDoc, now: Date = new Date()): boolean {
  if (doc.mode !== "checkin") {
    return false;
  }

  if (doc.lastCheckInAt) {
    const diffDays = toUtcDayNumber(now) - toUtcDayNumber(doc.lastCheckInAt);
    if (diffDays <= 0) {
      return false; // Ya marcó hoy (idempotente)
    }
    if (diffDays === 1) {
      doc.currentStreak = Math.max(0, doc.currentStreak || 0) + 1;
    } else {
      doc.currentStreak = 1;
      doc.startedAt = now;
    }
  } else {
    doc.currentStreak = 1;
    doc.startedAt = now;
  }

  doc.lastCheckInAt = now;
  doc.bestStreak = Math.max(doc.bestStreak || 0, doc.currentStreak);
  doc.updatedAt = now;
  return true;
}

export function applyStreakReset(doc: StreakDoc, now: Date = new Date()): void {
  const { bestStreak } = computeEffectiveStreak(doc, now);
  doc.bestStreak = bestStreak;
  doc.currentStreak = 0;
  doc.startedAt = now;
  doc.lastCheckInAt = null;
  doc.resetCount = (doc.resetCount || 0) + 1;
  doc.updatedAt = now;
}
