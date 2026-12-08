import { Hono, type Context } from "hono";
import { ObjectId } from "mongodb";
import { withBattlePassesCollection, withStreaksCollection } from "./db";
import {
  addStars,
  applyStreakCheckIn,
  applyStreakReset,
  normalizeRewardIcon,
} from "./logic";
import {
  isValidObjectId,
  normalizeBattlePassForDb,
  normalizeNewMissionForDb,
  normalizeStreakForDb,
  toBattlePassDto,
  toDateOrNull,
  toStreakDto,
} from "./mappers";
import type { Env } from "./types";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

const NOT_FOUND_PASS = { message: "Pase de batalla no encontrado" };
const NOT_FOUND_MISSION = { message: "Misión no encontrada" };
const NOT_FOUND_STREAK = { message: "Streak no encontrado" };

const app = new Hono<{ Bindings: Env }>();

app.use("*", async (c, next) => {
  if (c.req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }
  await next();
  for (const [key, value] of Object.entries(CORS_HEADERS)) {
    c.res.headers.set(key, value);
  }
});

app.notFound((c) => {
  return c.json({ message: "Ruta no encontrada" }, 404, CORS_HEADERS);
});

app.onError((err, c) => {
  console.error("Worker error:", err);
  return c.json(
    { message: "Error interno del servidor" },
    500,
    CORS_HEADERS
  );
});

async function parseJsonObject(c: Context): Promise<Record<string, unknown>> {
  const text = await c.req.text();
  if (!text.trim()) {
    return {};
  }
  const parsed: unknown = JSON.parse(text);
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    return {};
  }
  return parsed as Record<string, unknown>;
}

// Healthcheck
app.get("/up", (c) => c.json({ status: "ok", service: "battle-pass-to-do-list" }));

// 1. GET /api/battlepasses
app.get("/api/battlepasses", async (c) => {
  const docs = await withBattlePassesCollection(c.env, (col) =>
    col.find({}).toArray()
  );
  return c.json(docs.map(toBattlePassDto), 200);
});

// 2. GET /api/battlepasses/:id
app.get("/api/battlepasses/:id", async (c) => {
  const id = c.req.param("id");
  if (!isValidObjectId(id)) {
    return c.json(NOT_FOUND_PASS, 404);
  }

  const doc = await withBattlePassesCollection(c.env, (col) =>
    col.findOne({ _id: new ObjectId(id) })
  );
  if (!doc) {
    return c.json(NOT_FOUND_PASS, 404);
  }

  return c.json(toBattlePassDto(doc), 200);
});

// 3. POST /api/battlepasses
app.post("/api/battlepasses", async (c) => {
  const body = await parseJsonObject(c);
  const now = new Date();
  const objectId =
    typeof body.id === "string" && isValidObjectId(body.id)
      ? new ObjectId(body.id)
      : new ObjectId();

  const doc = normalizeBattlePassForDb(body, objectId, now, {
    forceCreatedAt: true,
  });

  await withBattlePassesCollection(c.env, (col) => col.insertOne(doc));

  const dto = toBattlePassDto(doc);
  return c.json(dto, 201, {
    Location: `/api/battlepasses/${dto.id}`,
  });
});

// 4. PUT /api/battlepasses/:id
app.put("/api/battlepasses/:id", async (c) => {
  const id = c.req.param("id");
  if (!isValidObjectId(id)) {
    return c.json(NOT_FOUND_PASS, 404);
  }

  const body = await parseJsonObject(c);
  const objectId = new ObjectId(id);

  const updated = await withBattlePassesCollection(c.env, async (col) => {
    const exists = await col.findOne(
      { _id: objectId },
      { projection: { _id: 1 } }
    );
    if (!exists) {
      return null;
    }

    const now = new Date();
    const doc = normalizeBattlePassForDb(body, objectId, now);
    await col.replaceOne({ _id: objectId }, doc);
    return doc;
  });

  if (!updated) {
    return c.json(NOT_FOUND_PASS, 404);
  }

  return c.json(toBattlePassDto(updated), 200);
});

// 5. DELETE /api/battlepasses/:id
app.delete("/api/battlepasses/:id", async (c) => {
  const id = c.req.param("id");
  if (!isValidObjectId(id)) {
    return c.json(NOT_FOUND_PASS, 404);
  }

  const deletedCount = await withBattlePassesCollection(c.env, async (col) => {
    const result = await col.deleteOne({ _id: new ObjectId(id) });
    return result.deletedCount;
  });

  if (deletedCount === 0) {
    return c.json(NOT_FOUND_PASS, 404);
  }

  return c.body(null, 204);
});

// 6. POST /api/battlepasses/:battlePassId/missions
app.post("/api/battlepasses/:battlePassId/missions", async (c) => {
  const battlePassId = c.req.param("battlePassId");
  if (!isValidObjectId(battlePassId)) {
    return c.json(NOT_FOUND_PASS, 404);
  }

  const body = await parseJsonObject(c);
  const objectId = new ObjectId(battlePassId);

  const updated = await withBattlePassesCollection(c.env, async (col) => {
    const pass = await col.findOne({ _id: objectId });
    if (!pass) {
      return null;
    }

    const now = new Date();
    const mission = normalizeNewMissionForDb(body, now);
    if (!Array.isArray(pass.missions)) {
      pass.missions = [];
    }
    pass.missions.push(mission);
    pass.updatedAt = now;

    await col.replaceOne({ _id: objectId }, pass);
    return pass;
  });

  if (!updated) {
    return c.json(NOT_FOUND_PASS, 404);
  }

  return c.json(toBattlePassDto(updated), 200);
});

// 7. PUT /api/battlepasses/:battlePassId/missions/:missionId
app.put("/api/battlepasses/:battlePassId/missions/:missionId", async (c) => {
  const battlePassId = c.req.param("battlePassId");
  const missionId = c.req.param("missionId");
  if (!isValidObjectId(battlePassId)) {
    return c.json(NOT_FOUND_PASS, 404);
  }

  const body = await parseJsonObject(c);
  const objectId = new ObjectId(battlePassId);

  const result = await withBattlePassesCollection(c.env, async (col) => {
    const pass = await col.findOne({ _id: objectId });
    if (!pass) {
      return { status: "pass_not_found" as const };
    }

    const mission = (pass.missions ?? []).find((m) => m.id === missionId);
    if (!mission) {
      return { status: "mission_not_found" as const };
    }

    if ("title" in body) {
      mission.title = typeof body.title === "string" ? body.title : "";
    }
    if ("description" in body) {
      mission.description =
        typeof body.description === "string" ? body.description : "";
    }
    if ("starsValue" in body) {
      mission.starsValue =
        typeof body.starsValue === "number" && Number.isFinite(body.starsValue)
          ? Math.trunc(body.starsValue)
          : 1;
    }
    if ("orden" in body) {
      mission.orden =
        typeof body.orden === "number" && Number.isFinite(body.orden)
          ? Math.trunc(body.orden)
          : 0;
    }
    if ("startDate" in body) {
      mission.startDate = toDateOrNull(body.startDate);
    }
    if ("endDate" in body) {
      mission.endDate = toDateOrNull(body.endDate);
    }
    if ("color" in body) {
      mission.color = typeof body.color === "string" ? body.color : null;
    }

    pass.updatedAt = new Date();
    await col.replaceOne({ _id: objectId }, pass);
    return { status: "ok" as const, pass };
  });

  if (result.status === "pass_not_found") {
    return c.json(NOT_FOUND_PASS, 404);
  }
  if (result.status === "mission_not_found") {
    return c.json(NOT_FOUND_MISSION, 404);
  }

  return c.json(toBattlePassDto(result.pass), 200);
});

// 8. DELETE /api/battlepasses/:battlePassId/missions/:missionId
app.delete("/api/battlepasses/:battlePassId/missions/:missionId", async (c) => {
  const battlePassId = c.req.param("battlePassId");
  const missionId = c.req.param("missionId");
  if (!isValidObjectId(battlePassId)) {
    return c.json(NOT_FOUND_PASS, 404);
  }

  const objectId = new ObjectId(battlePassId);
  const updated = await withBattlePassesCollection(c.env, async (col) => {
    const pass = await col.findOne({ _id: objectId });
    if (!pass) {
      return null;
    }

    pass.missions = (pass.missions ?? []).filter((m) => m.id !== missionId);
    pass.updatedAt = new Date();
    await col.replaceOne({ _id: objectId }, pass);
    return pass;
  });

  if (!updated) {
    return c.json(NOT_FOUND_PASS, 404);
  }

  return c.json(toBattlePassDto(updated), 200);
});

// 9. POST /api/battlepasses/:battlePassId/missions/:missionId/complete
app.post(
  "/api/battlepasses/:battlePassId/missions/:missionId/complete",
  async (c) => {
    const battlePassId = c.req.param("battlePassId");
    const missionId = c.req.param("missionId");
    if (!isValidObjectId(battlePassId)) {
      return c.json(NOT_FOUND_PASS, 404);
    }

    const objectId = new ObjectId(battlePassId);
    const result = await withBattlePassesCollection(c.env, async (col) => {
      const pass = await col.findOne({ _id: objectId });
      if (!pass) {
        return { status: "pass_not_found" as const };
      }

      const mission = (pass.missions ?? []).find((m) => m.id === missionId);
      if (!mission) {
        return { status: "mission_not_found" as const };
      }

      if (!mission.completed) {
        const now = new Date();
        mission.completed = true;
        mission.completedAt = now;
        if (mission.metricType === "counter" && mission.targetValue != null) {
          mission.currentValue = mission.targetValue;
        }
        addStars(pass, mission.starsValue);
        pass.updatedAt = now;
        await col.replaceOne({ _id: objectId }, pass);
      }

      return { status: "ok" as const, pass };
    });

    if (result.status === "pass_not_found") {
      return c.json(NOT_FOUND_PASS, 404);
    }
    if (result.status === "mission_not_found") {
      return c.json(NOT_FOUND_MISSION, 404);
    }

    return c.json(toBattlePassDto(result.pass), 200);
  }
);

// 10. POST /api/battlepasses/:battlePassId/missions/:missionId/progress
app.post(
  "/api/battlepasses/:battlePassId/missions/:missionId/progress",
  async (c) => {
    const battlePassId = c.req.param("battlePassId");
    const missionId = c.req.param("missionId");
    if (!isValidObjectId(battlePassId)) {
      return c.json(NOT_FOUND_PASS, 404);
    }

    const body = await parseJsonObject(c);
    const amount =
      typeof body.amount === "number" && Number.isFinite(body.amount)
        ? Math.trunc(body.amount)
        : 1;

    const objectId = new ObjectId(battlePassId);
    const result = await withBattlePassesCollection(c.env, async (col) => {
      const pass = await col.findOne({ _id: objectId });
      if (!pass) {
        return { status: "pass_not_found" as const };
      }

      const mission = (pass.missions ?? []).find((m) => m.id === missionId);
      if (!mission) {
        return { status: "mission_not_found" as const };
      }

      if (
        !mission.completed &&
        mission.metricType === "counter" &&
        mission.targetValue != null
      ) {
        const now = new Date();
        mission.currentValue = Math.min(
          mission.targetValue,
          mission.currentValue + amount
        );
        if (mission.currentValue >= mission.targetValue) {
          mission.completed = true;
          mission.completedAt = now;
          addStars(pass, mission.starsValue);
        }
        pass.updatedAt = now;
        await col.replaceOne({ _id: objectId }, pass);
      }

      return { status: "ok" as const, pass };
    });

    if (result.status === "pass_not_found") {
      return c.json(NOT_FOUND_PASS, 404);
    }
    if (result.status === "mission_not_found") {
      return c.json(NOT_FOUND_MISSION, 404);
    }

    return c.json(toBattlePassDto(result.pass), 200);
  }
);

// 11. POST /api/battlepasses/:battlePassId/rewards/:level
app.post("/api/battlepasses/:battlePassId/rewards/:level", async (c) => {
  const battlePassId = c.req.param("battlePassId");
  const level = Number.parseInt(c.req.param("level"), 10);
  if (!isValidObjectId(battlePassId)) {
    return c.json(NOT_FOUND_PASS, 404);
  }
  if (Number.isNaN(level)) {
    return c.json({ message: "Nivel inválido" }, 400);
  }

  const body = await parseJsonObject(c);
  const name = typeof body.name === "string" ? body.name : "";
  const icon = normalizeRewardIcon(body.icon);

  const objectId = new ObjectId(battlePassId);
  const updated = await withBattlePassesCollection(c.env, async (col) => {
    const pass = await col.findOne({ _id: objectId });
    if (!pass) {
      return null;
    }

    if (!Array.isArray(pass.rewards)) {
      pass.rewards = [];
    }

    const existing = pass.rewards.find((r) => r.level === level);
    if (existing) {
      existing.name = name;
      existing.icon = icon;
    } else {
      pass.rewards.push({
        level,
        name,
        icon,
        claimed: false,
      });
    }

    pass.updatedAt = new Date();
    await col.replaceOne({ _id: objectId }, pass);
    return pass;
  });

  if (!updated) {
    return c.json(NOT_FOUND_PASS, 404);
  }

  return c.json(toBattlePassDto(updated), 200);
});

// 12. POST /api/battlepasses/:battlePassId/rewards/:level/claim
app.post("/api/battlepasses/:battlePassId/rewards/:level/claim", async (c) => {
  const battlePassId = c.req.param("battlePassId");
  const level = Number.parseInt(c.req.param("level"), 10);
  if (!isValidObjectId(battlePassId)) {
    return c.json(NOT_FOUND_PASS, 404);
  }
  if (Number.isNaN(level)) {
    return c.json({ message: "Nivel inválido" }, 400);
  }

  const objectId = new ObjectId(battlePassId);
  const updated = await withBattlePassesCollection(c.env, async (col) => {
    const pass = await col.findOne({ _id: objectId });
    if (!pass) {
      return null;
    }

    const reward = (pass.rewards ?? []).find((r) => r.level === level);
    if (reward && !reward.claimed) {
      reward.claimed = true;
      pass.updatedAt = new Date();
      await col.replaceOne({ _id: objectId }, pass);
    }

    return pass;
  });

  if (!updated) {
    return c.json(NOT_FOUND_PASS, 404);
  }

  return c.json(toBattlePassDto(updated), 200);
});

// =====================================================================
// STREAKS (/api/streaks)
// =====================================================================

// GET /api/streaks
app.get("/api/streaks", async (c) => {
  const docs = await withStreaksCollection(c.env, (col) =>
    col.find({}).sort({ createdAt: -1 }).toArray()
  );
  const now = new Date();
  return c.json(docs.map((doc) => toStreakDto(doc, now)), 200);
});

// GET /api/streaks/:id
app.get("/api/streaks/:id", async (c) => {
  const id = c.req.param("id");
  if (!isValidObjectId(id)) {
    return c.json(NOT_FOUND_STREAK, 404);
  }

  const doc = await withStreaksCollection(c.env, (col) =>
    col.findOne({ _id: new ObjectId(id) })
  );
  if (!doc) {
    return c.json(NOT_FOUND_STREAK, 404);
  }

  return c.json(toStreakDto(doc), 200);
});

// POST /api/streaks
app.post("/api/streaks", async (c) => {
  const body = await parseJsonObject(c);
  const now = new Date();
  const objectId =
    typeof body.id === "string" && isValidObjectId(body.id)
      ? new ObjectId(body.id)
      : new ObjectId();

  const doc = normalizeStreakForDb(body, objectId, now);
  await withStreaksCollection(c.env, (col) => col.insertOne(doc));

  const dto = toStreakDto(doc, now);
  return c.json(dto, 201, {
    Location: `/api/streaks/${dto.id}`,
  });
});

// PUT /api/streaks/:id
app.put("/api/streaks/:id", async (c) => {
  const id = c.req.param("id");
  if (!isValidObjectId(id)) {
    return c.json(NOT_FOUND_STREAK, 404);
  }

  const body = await parseJsonObject(c);
  const objectId = new ObjectId(id);

  const updated = await withStreaksCollection(c.env, async (col) => {
    const existing = await col.findOne({ _id: objectId });
    if (!existing) {
      return null;
    }

    const now = new Date();
    const doc = normalizeStreakForDb(body, objectId, now, existing);
    await col.replaceOne({ _id: objectId }, doc);
    return doc;
  });

  if (!updated) {
    return c.json(NOT_FOUND_STREAK, 404);
  }

  return c.json(toStreakDto(updated), 200);
});

// DELETE /api/streaks/:id
app.delete("/api/streaks/:id", async (c) => {
  const id = c.req.param("id");
  if (!isValidObjectId(id)) {
    return c.json(NOT_FOUND_STREAK, 404);
  }

  const deletedCount = await withStreaksCollection(c.env, async (col) => {
    const result = await col.deleteOne({ _id: new ObjectId(id) });
    return result.deletedCount;
  });

  if (deletedCount === 0) {
    return c.json(NOT_FOUND_STREAK, 404);
  }

  return c.body(null, 204);
});

// POST /api/streaks/:id/checkin
app.post("/api/streaks/:id/checkin", async (c) => {
  const id = c.req.param("id");
  if (!isValidObjectId(id)) {
    return c.json(NOT_FOUND_STREAK, 404);
  }

  const objectId = new ObjectId(id);
  const now = new Date();
  const updated = await withStreaksCollection(c.env, async (col) => {
    const doc = await col.findOne({ _id: objectId });
    if (!doc) {
      return null;
    }

    const changed = applyStreakCheckIn(doc, now);
    if (changed) {
      await col.replaceOne({ _id: objectId }, doc);
    }
    return doc;
  });

  if (!updated) {
    return c.json(NOT_FOUND_STREAK, 404);
  }

  return c.json(toStreakDto(updated, now), 200);
});

// POST /api/streaks/:id/reset
app.post("/api/streaks/:id/reset", async (c) => {
  const id = c.req.param("id");
  if (!isValidObjectId(id)) {
    return c.json(NOT_FOUND_STREAK, 404);
  }

  const objectId = new ObjectId(id);
  const now = new Date();
  const updated = await withStreaksCollection(c.env, async (col) => {
    const doc = await col.findOne({ _id: objectId });
    if (!doc) {
      return null;
    }

    applyStreakReset(doc, now);
    await col.replaceOne({ _id: objectId }, doc);
    return doc;
  });

  if (!updated) {
    return c.json(NOT_FOUND_STREAK, 404);
  }

  return c.json(toStreakDto(updated, now), 200);
});

export default app;
