import { ObjectId } from "mongodb";
import type {
  BattlePassDoc,
  BattlePassDto,
  MetricType,
  MissionDoc,
  MissionDto,
  RewardDoc,
  RewardDto,
} from "./types";

const HEX_24_REGEX = /^[0-9a-fA-F]{24}$/;

export function isValidObjectId(id: string): boolean {
  return typeof id === "string" && HEX_24_REGEX.test(id) && ObjectId.isValid(id);
}

export function toDateOrNull(value: unknown): Date | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  if (typeof value === "string" || typeof value === "number") {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  return null;
}

export function toDateOrNow(value: unknown, now: Date): Date {
  return toDateOrNull(value) ?? now;
}

function toIsoOrNull(value: Date | string | null | undefined): string | null {
  const date = toDateOrNull(value);
  return date ? date.toISOString() : null;
}

function toIsoOrNow(value: Date | string | null | undefined): string {
  const date = toDateOrNull(value) ?? new Date();
  return date.toISOString();
}

function toInt(value: unknown, fallback: number): number {
  if (typeof value === "number" && Number.isFinite(value)) {
    return Math.trunc(value);
  }
  return fallback;
}

function toIntOrNull(value: unknown): number | null {
  if (value === null || value === undefined) {
    return null;
  }
  if (typeof value === "number" && Number.isFinite(value)) {
    return Math.trunc(value);
  }
  return null;
}

export function normalizeRewardForDb(raw: Record<string, unknown>): RewardDoc {
  return {
    level: toInt(raw.level, 0),
    name: typeof raw.name === "string" ? raw.name : "",
    icon: typeof raw.icon === "string" ? raw.icon : "🎁",
    claimed: typeof raw.claimed === "boolean" ? raw.claimed : false,
  };
}

export function normalizeMissionForDb(raw: Record<string, unknown>, now: Date): MissionDoc {
  const metricType: MetricType = raw.metricType === "counter" ? "counter" : "boolean";
  return {
    id: typeof raw.id === "string" && raw.id.length > 0 ? raw.id : new ObjectId().toString(),
    orden: toInt(raw.orden, 0),
    title: typeof raw.title === "string" ? raw.title : "",
    description: typeof raw.description === "string" ? raw.description : "",
    starsValue: toInt(raw.starsValue, 1),
    color: typeof raw.color === "string" ? raw.color : null,
    metricType,
    unit: typeof raw.unit === "string" ? raw.unit : null,
    targetValue: toIntOrNull(raw.targetValue),
    currentValue: toInt(raw.currentValue, 0),
    completed: typeof raw.completed === "boolean" ? raw.completed : false,
    completedAt: toDateOrNull(raw.completedAt),
    startDate: toDateOrNull(raw.startDate),
    endDate: toDateOrNull(raw.endDate),
    createdAt: toDateOrNow(raw.createdAt, now),
  };
}

export function normalizeNewMissionForDb(raw: Record<string, unknown>, now: Date): MissionDoc {
  const isCounter = raw.metricType === "counter";
  return {
    id: new ObjectId().toString(),
    orden: toInt(raw.orden, 0),
    title: typeof raw.title === "string" ? raw.title : "",
    description: typeof raw.description === "string" ? raw.description : "",
    starsValue: toInt(raw.starsValue, 1),
    color: typeof raw.color === "string" ? raw.color : null,
    metricType: isCounter ? "counter" : "boolean",
    unit: isCounter && typeof raw.unit === "string" ? raw.unit : null,
    targetValue: isCounter ? toIntOrNull(raw.targetValue) : null,
    currentValue: 0,
    completed: false,
    completedAt: null,
    startDate: toDateOrNull(raw.startDate),
    endDate: toDateOrNull(raw.endDate),
    createdAt: now,
  };
}

export function normalizeBattlePassForDb(
  raw: Record<string, unknown>,
  objectId: ObjectId,
  now: Date,
  options?: { forceCreatedAt?: boolean }
): BattlePassDoc {
  const rawMissions = Array.isArray(raw.missions) ? raw.missions : [];
  const rawRewards = Array.isArray(raw.rewards) ? raw.rewards : [];

  return {
    _id: objectId,
    name: typeof raw.name === "string" ? raw.name : "",
    icon: typeof raw.icon === "string" ? raw.icon : "⭐",
    color: typeof raw.color === "string" ? raw.color : "#ff2a85",
    description: typeof raw.description === "string" ? raw.description : "",
    starsPerLevel: toInt(raw.starsPerLevel, 10),
    maxLevel: toInt(raw.maxLevel, 20),
    currentLevel: toInt(raw.currentLevel, 1),
    currentStars: toInt(raw.currentStars, 0),
    totalStarsEarned: toInt(raw.totalStarsEarned, 0),
    createdAt: options?.forceCreatedAt ? now : toDateOrNow(raw.createdAt, now),
    updatedAt: now,
    missions: rawMissions
      .filter((m): m is Record<string, unknown> => m !== null && typeof m === "object")
      .map((m) => normalizeMissionForDb(m, now)),
    rewards: rawRewards
      .filter((r): r is Record<string, unknown> => r !== null && typeof r === "object")
      .map((r) => normalizeRewardForDb(r)),
  };
}

export function toMissionDto(doc: MissionDoc): MissionDto {
  return {
    id: doc.id ?? "",
    orden: doc.orden ?? 0,
    title: doc.title ?? "",
    description: doc.description ?? "",
    starsValue: doc.starsValue ?? 1,
    color: doc.color ?? null,
    metricType: doc.metricType === "counter" ? "counter" : "boolean",
    unit: doc.unit ?? null,
    targetValue: doc.targetValue ?? null,
    currentValue: doc.currentValue ?? 0,
    completed: Boolean(doc.completed),
    completedAt: toIsoOrNull(doc.completedAt),
    startDate: toIsoOrNull(doc.startDate),
    endDate: toIsoOrNull(doc.endDate),
    createdAt: toIsoOrNow(doc.createdAt),
  };
}

export function toRewardDto(doc: RewardDoc): RewardDto {
  return {
    level: doc.level ?? 0,
    name: doc.name ?? "",
    icon: doc.icon ?? "🎁",
    claimed: Boolean(doc.claimed),
  };
}

export function toBattlePassDto(doc: BattlePassDoc): BattlePassDto {
  return {
    id: doc._id.toString(),
    name: doc.name ?? "",
    icon: doc.icon ?? "⭐",
    color: doc.color ?? "#ff2a85",
    description: doc.description ?? "",
    starsPerLevel: doc.starsPerLevel ?? 10,
    maxLevel: doc.maxLevel ?? 20,
    currentLevel: doc.currentLevel ?? 1,
    currentStars: doc.currentStars ?? 0,
    totalStarsEarned: doc.totalStarsEarned ?? 0,
    createdAt: toIsoOrNow(doc.createdAt),
    updatedAt: toIsoOrNow(doc.updatedAt),
    missions: Array.isArray(doc.missions) ? doc.missions.map(toMissionDto) : [],
    rewards: Array.isArray(doc.rewards) ? doc.rewards.map(toRewardDto) : [],
  };
}
