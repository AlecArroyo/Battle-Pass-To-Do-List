import { MongoClient, type Collection, type MongoClientOptions } from "mongodb";
import type { BattlePassDoc, Env } from "./types";

const DEFAULT_DB_NAME = "PasesDeVidaDb";
const DEFAULT_COLLECTION_NAME = "BattlePasses";

export async function withBattlePassesCollection<T>(
  env: Env,
  fn: (collection: Collection<BattlePassDoc>) => Promise<T>
): Promise<T> {
  if (!env.MONGODB_URI) {
    throw new Error("MONGODB_URI no está configurado en las variables de entorno.");
  }

  const client = new MongoClient(env.MONGODB_URI, {
    maxPoolSize: 1,
  } as MongoClientOptions);

  try {
    await client.connect();
    const dbName = env.MONGODB_DB_NAME || DEFAULT_DB_NAME;
    const collectionName = env.MONGODB_COLLECTION_NAME || DEFAULT_COLLECTION_NAME;
    const collection = client.db(dbName).collection<BattlePassDoc>(collectionName);
    return await fn(collection);
  } finally {
    try {
      await client.close();
    } catch {
      // Evita sobrescribir errores de la operación principal al cerrar el socket
    }
  }
}
