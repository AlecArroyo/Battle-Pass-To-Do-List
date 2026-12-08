import test from "node:test";
import assert from "node:assert/strict";
import { ObjectId } from "mongodb";
import {
  addStars,
  applyStreakCheckIn,
  applyStreakReset,
  computeEffectiveStreak,
  normalizeRewardIcon,
} from "../src/logic.ts";
import {
  isValidObjectId,
  normalizeBattlePassForDb,
  normalizeNewMissionForDb,
  normalizeStreakForDb,
  toBattlePassDto,
  toStreakDto,
} from "../src/mappers.ts";

test("addStars sube múltiples niveles y mantiene el resto de estrellas", () => {
  const now = new Date();
  const pass = normalizeBattlePassForDb(
    { starsPerLevel: 10, maxLevel: 5, currentLevel: 1, currentStars: 3, totalStarsEarned: 3 },
    new ObjectId(),
    now
  );

  addStars(pass, 25);

  assert.equal(pass.totalStarsEarned, 28);
  assert.equal(pass.currentLevel, 3);
  assert.equal(pass.currentStars, 8);
});

test("addStars al llegar a maxLevel fija currentStars = starsPerLevel pero sigue sumando totalStarsEarned", () => {
  const now = new Date();
  const pass = normalizeBattlePassForDb(
    { starsPerLevel: 10, maxLevel: 3, currentLevel: 2, currentStars: 5, totalStarsEarned: 15 },
    new ObjectId(),
    now
  );

  addStars(pass, 30);

  assert.equal(pass.totalStarsEarned, 45);
  assert.equal(pass.currentLevel, 3);
  assert.equal(pass.currentStars, 10);
});

test("toBattlePassDto mapea _id a id, omite _id y conserva nulls explícitos", () => {
  const now = new Date("2026-12-07T22:32:00.000Z");
  const oid = new ObjectId();
  const doc = normalizeBattlePassForDb({ name: "Pase Prueba" }, oid, now, {
    forceCreatedAt: true,
  });
  doc.missions.push(
    normalizeNewMissionForDb({ title: "Leer", metricType: "boolean", unit: "pags", targetValue: 10 }, now)
  );

  const dto = toBattlePassDto(doc);

  assert.equal(dto.id, oid.toString());
  assert.equal("_id" in dto, false);
  assert.equal(dto.createdAt, "2026-12-07T22:32:00.000Z");
  assert.equal(dto.missions.length, 1);
  assert.equal(dto.missions[0].metricType, "boolean");
  assert.equal(dto.missions[0].unit, null);
  assert.equal(dto.missions[0].targetValue, null);
  assert.equal(dto.missions[0].color, null);
  assert.equal(dto.missions[0].completedAt, null);
  assert.equal(dto.missions[0].startDate, null);
  assert.equal(dto.missions[0].endDate, null);
  assert.equal(isValidObjectId(dto.missions[0].id), true);
});

test("normalizeRewardIcon usa 🎁 cuando es null, vacío o solo espacios", () => {
  assert.equal(normalizeRewardIcon(null), "🎁");
  assert.equal(normalizeRewardIcon(""), "🎁");
  assert.equal(normalizeRewardIcon("   "), "🎁");
  assert.equal(normalizeRewardIcon("🍕"), "🍕");
});

test("isValidObjectId rechaza ids inválidos", () => {
  assert.equal(isValidObjectId("123"), false);
  assert.equal(isValidObjectId("zzzzzzzzzzzzzzzzzzzzzzzz"), false);
  assert.equal(isValidObjectId(new ObjectId().toString()), true);
});

test("Streak modo auto calcula días desde startedAt y preserva bestStreak al reiniciar", () => {
  const start = new Date("2026-12-01T10:00:00.000Z");
  const day6 = new Date("2026-12-07T15:00:00.000Z");
  const doc = normalizeStreakForDb(
    {
      title: "Duchas frías",
      description: "Cantidad de días sin bañarme con agua caliente",
      mode: "auto",
      startedAt: start.toISOString(),
    },
    new ObjectId(),
    start
  );

  const dtoBefore = toStreakDto(doc, day6);
  assert.equal(dtoBefore.currentStreak, 6);
  assert.equal(dtoBefore.bestStreak, 6);
  assert.equal("_id" in dtoBefore, false);

  applyStreakReset(doc, day6);
  const dtoAfter = toStreakDto(doc, day6);
  assert.equal(dtoAfter.currentStreak, 0);
  assert.equal(dtoAfter.bestStreak, 6);
  assert.equal(dtoAfter.resetCount, 1);
});

test("Streak modo checkin suma días consecutivos, es idempotente el mismo día y se reinicia si se pierde un día", () => {
  const day1 = new Date("2026-12-01T12:00:00.000Z");
  const day1Later = new Date("2026-12-01T20:00:00.000Z");
  const day2 = new Date("2026-12-02T09:00:00.000Z");
  const day5 = new Date("2026-12-05T09:00:00.000Z");

  const doc = normalizeStreakForDb(
    { title: "Leer 20 min", description: "Leer cada día", mode: "checkin" },
    new ObjectId(),
    day1
  );

  assert.equal(applyStreakCheckIn(doc, day1), true);
  assert.equal(doc.currentStreak, 1);
  assert.equal(applyStreakCheckIn(doc, day1Later), false); // mismo día
  assert.equal(doc.currentStreak, 1);

  assert.equal(applyStreakCheckIn(doc, day2), true);
  assert.equal(doc.currentStreak, 2);
  assert.equal(doc.bestStreak, 2);

  // Pasaron 3 días sin check-in -> effective streak es 0 pero bestStreak se mantiene
  const expired = computeEffectiveStreak(doc, day5);
  assert.equal(expired.currentStreak, 0);
  assert.equal(expired.bestStreak, 2);
  assert.equal(expired.checkedInToday, false);

  // Al volver a marcar check-in, arranca en 1
  assert.equal(applyStreakCheckIn(doc, day5), true);
  assert.equal(doc.currentStreak, 1);
  assert.equal(doc.bestStreak, 2);
});
