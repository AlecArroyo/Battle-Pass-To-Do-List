import { MongoClient, type Collection, type Document, type MongoClientOptions } from "mongodb";
import type { BattlePassDoc, Env, StreakDoc } from "./types";

const DEFAULT_DB_NAME = "PasesDeVidaDb";
const DEFAULT_COLLECTION_NAME = "BattlePasses";
const DEFAULT_STREAKS_COLLECTION_NAME = "Streaks";

async function withCollection<TDoc extends Document, TResult>(
  env: Env,
  collectionName: string,
  fn: (collection: Collection<TDoc>) => Promise<TResult>
): Promise<TResult> {
  if (!env.MONGODB_URI) {
    throw new Error("MONGODB_URI no está configurado en las variables de entorno.");
  }

  const client = new MongoClient(env.MONGODB_URI, {
    maxPoolSize: 1,
  } as MongoClientOptions);

  try {
    await client.connect();
    const dbName = env.MONGODB_DB_NAME || DEFAULT_DB_NAME;
    const collection = client.db(dbName).collection<TDoc>(collectionName);
    return await fn(collection);
  } finally {
    try {
      await client.close();
    } catch {
      // Evita sobrescribir errores de la operación principal al cerrar el socket
    }
  }
}

export async function withBattlePassesCollection<T>(
  env: Env,
  fn: (collection: Collection<BattlePassDoc>) => Promise<T>
): Promise<T> {
  const collectionName = env.MONGODB_COLLECTION_NAME || DEFAULT_COLLECTION_NAME;
  return withCollection<BattlePassDoc, T>(env, collectionName, fn);
}

export async function withStreaksCollection<T>(
  env: Env,
  fn: (collection: Collection<StreakDoc>) => Promise<T>
): Promise<T> {
  const collectionName =
    env.MONGODB_STREAKS_COLLECTION_NAME || DEFAULT_STREAKS_COLLECTION_NAME;
  return withCollection<StreakDoc, T>(env, collectionName, fn);
}
