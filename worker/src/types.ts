import type { ObjectId } from "mongodb";

export interface Env {
  MONGODB_URI: string;
  MONGODB_DB_NAME?: string;
  MONGODB_COLLECTION_NAME?: string;
  MONGODB_STREAKS_COLLECTION_NAME?: string;
}

export type StreakMode = "auto" | "checkin";

export interface StreakDto {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  mode: StreakMode;
  startedAt: string;
  currentStreak: number;
  bestStreak: number;
  lastCheckInAt: string | null;
  checkedInToday: boolean;
  resetCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface StreakDoc {
  _id: ObjectId;
  title: string;
  description: string;
  icon: string;
  color: string;
  mode: StreakMode;
  startedAt: Date;
  currentStreak: number;
  bestStreak: number;
  lastCheckInAt: Date | null;
  resetCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export type MetricType = "boolean" | "counter";

export interface MissionDto {
  id: string;
  orden: number;
  title: string;
  description: string;
  starsValue: number;
  color: string | null;
  metricType: MetricType;
  unit: string | null;
  targetValue: number | null;
  currentValue: number;
  completed: boolean;
  completedAt: string | null;
  startDate: string | null;
  endDate: string | null;
  createdAt: string;
}

export interface RewardDto {
  level: number;
  name: string;
  icon: string;
  claimed: boolean;
}

export interface BattlePassDto {
  id: string;
  name: string;
  icon: string;
  color: string;
  description: string;
  starsPerLevel: number;
  maxLevel: number;
  currentLevel: number;
  currentStars: number;
  totalStarsEarned: number;
  createdAt: string;
  updatedAt: string;
  missions: MissionDto[];
  rewards: RewardDto[];
}

export interface MissionDoc {
  id: string;
  orden: number;
  title: string;
  description: string;
  starsValue: number;
  color: string | null;
  metricType: MetricType;
  unit: string | null;
  targetValue: number | null;
  currentValue: number;
  completed: boolean;
  completedAt: Date | null;
  startDate: Date | null;
  endDate: Date | null;
  createdAt: Date;
}

export interface RewardDoc {
  level: number;
  name: string;
  icon: string;
  claimed: boolean;
}

export interface BattlePassDoc {
  _id: ObjectId;
  name: string;
  icon: string;
  color: string;
  description: string;
  starsPerLevel: number;
  maxLevel: number;
  currentLevel: number;
  currentStars: number;
  totalStarsEarned: number;
  createdAt: Date;
  updatedAt: Date;
  missions: MissionDoc[];
  rewards: RewardDoc[];
}
