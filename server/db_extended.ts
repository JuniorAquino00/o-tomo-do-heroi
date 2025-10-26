import { eq } from "drizzle-orm";
import { getDb } from "./db";
import { items, locations, npcs, journalEntries, achievements, diceRolls, Item, InsertItem, Location, InsertLocation, Npc, InsertNpc, JournalEntry, InsertJournalEntry, Achievement, InsertAchievement, DiceRoll, InsertDiceRoll } from "../drizzle/schema";
import { nanoid } from "nanoid";

// === ITEMS ===
export async function createItem(data: Omit<InsertItem, 'id'>): Promise<Item> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const item: InsertItem = {
    ...data,
    id: nanoid(),
  };

  await db.insert(items).values(item);
  return item as Item;
}

export async function getItemsByCharacter(characterId: string): Promise<Item[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(items).where(eq(items.characterId, characterId));
}

export async function deleteItem(itemId: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(items).where(eq(items.id, itemId));
}

// === LOCATIONS ===
export async function createLocation(data: Omit<InsertLocation, 'id'>): Promise<Location> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const location: InsertLocation = {
    ...data,
    id: nanoid(),
  };

  await db.insert(locations).values(location);
  return location as Location;
}

export async function getLocationsByCampaign(campaignId: string): Promise<Location[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(locations).where(eq(locations.campaignId, campaignId));
}

// === NPCs ===
export async function createNpc(data: Omit<InsertNpc, 'id'>): Promise<Npc> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const npc: InsertNpc = {
    ...data,
    id: nanoid(),
  };

  await db.insert(npcs).values(npc);
  return npc as Npc;
}

export async function getNpcsByCampaign(campaignId: string): Promise<Npc[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(npcs).where(eq(npcs.campaignId, campaignId));
}

// === JOURNAL ENTRIES ===
export async function createJournalEntry(data: Omit<InsertJournalEntry, 'id'>): Promise<JournalEntry> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const entry: InsertJournalEntry = {
    ...data,
    id: nanoid(),
  };

  await db.insert(journalEntries).values(entry);
  return entry as JournalEntry;
}

export async function getJournalEntriesByCampaign(campaignId: string): Promise<JournalEntry[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(journalEntries).where(eq(journalEntries.campaignId, campaignId));
}

// === ACHIEVEMENTS ===
export async function createAchievement(data: Omit<InsertAchievement, 'id'>): Promise<Achievement> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const achievement: InsertAchievement = {
    ...data,
    id: nanoid(),
  };

  await db.insert(achievements).values(achievement);
  return achievement as Achievement;
}

export async function getAchievementsByCampaign(campaignId: string): Promise<Achievement[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(achievements).where(eq(achievements.campaignId, campaignId));
}

// === DICE ROLLS ===
export async function createDiceRoll(data: Omit<InsertDiceRoll, 'id'>): Promise<DiceRoll> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const roll: InsertDiceRoll = {
    ...data,
    id: nanoid(),
  };

  await db.insert(diceRolls).values(roll);
  return roll as DiceRoll;
}

export async function getDiceRollsByCampaign(campaignId: string, limit?: number): Promise<DiceRoll[]> {
  const db = await getDb();
  if (!db) return [];

  let query = db.select().from(diceRolls).where(eq(diceRolls.campaignId, campaignId));
  
  if (limit) {
    query = query.limit(limit) as any;
  }

  return await query;
}

