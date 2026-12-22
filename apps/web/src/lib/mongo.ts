import { MongoClient, type Db } from "mongodb";

declare global {
  var __busTicketMongoClient: Promise<MongoClient> | undefined;
}

export async function getDb(): Promise<Db> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is required. Set it in apps/web/.env.local.");
  }

  if (!globalThis.__busTicketMongoClient) {
    globalThis.__busTicketMongoClient = new MongoClient(uri).connect();
  }

  const client = await globalThis.__busTicketMongoClient;
  return client.db(process.env.MONGODB_DB || "bus-booking");
}
