import { mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  id: varchar("id", { length: 64 }).primaryKey(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Campanhas de RPG
export const campaigns = mysqlTable("campaigns", {
  id: varchar("id", { length: 64 }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  ownerId: varchar("ownerId", { length: 64 }).notNull(),
  shareCode: varchar("shareCode", { length: 32 }).unique(),
  isActive: mysqlEnum("isActive", ["true", "false"]).default("true").notNull(),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow(),
});

export type Campaign = typeof campaigns.$inferSelect;
export type InsertCampaign = typeof campaigns.$inferInsert;

// Relacionamento entre usuários e campanhas (para jogadores que entraram via código)
export const campaignMembers = mysqlTable("campaignMembers", {
  id: varchar("id", { length: 64 }).primaryKey(),
  campaignId: varchar("campaignId", { length: 64 }).notNull(),
  userId: varchar("userId", { length: 64 }).notNull(),
  role: mysqlEnum("role", ["owner", "player"]).default("player").notNull(),
  joinedAt: timestamp("joinedAt").defaultNow(),
});

export type CampaignMember = typeof campaignMembers.$inferSelect;
export type InsertCampaignMember = typeof campaignMembers.$inferInsert;

// Personagens dos jogadores
export const characters = mysqlTable("characters", {
  id: varchar("id", { length: 64 }).primaryKey(),
  campaignId: varchar("campaignId", { length: 64 }).notNull(),
  userId: varchar("userId", { length: 64 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  race: varchar("race", { length: 100 }),
  class: varchar("class", { length: 100 }),
  level: varchar("level", { length: 10 }).default("1"),
  hp: varchar("hp", { length: 10 }).default("10"),
  maxHp: varchar("maxHp", { length: 10 }).default("10"),
  ac: varchar("ac", { length: 10 }).default("10"),
  stats: text("stats"), // JSON: { str, dex, con, int, wis, cha }
  inventory: text("inventory"), // JSON array
  spells: text("spells"), // JSON array
  portraitUrl: text("portraitUrl"), // URL da imagem do personagem
  experience: varchar("experience", { length: 10 }).default("0"),
  proficiencies: text("proficiencies"), // JSON array
  createdAt: timestamp("createdAt").defaultNow(),
});

export type Character = typeof characters.$inferSelect;
export type InsertCharacter = typeof characters.$inferInsert;

// Mensagens do chat
export const messages = mysqlTable("messages", {
  id: varchar("id", { length: 64 }).primaryKey(),
  campaignId: varchar("campaignId", { length: 64 }).notNull(),
  userId: varchar("userId", { length: 64 }),
  characterId: varchar("characterId", { length: 64 }),
  content: text("content").notNull(),
  type: mysqlEnum("type", ["player", "dm", "system", "combat"]).default("player").notNull(),
  createdAt: timestamp("createdAt").defaultNow(),
});

export type Message = typeof messages.$inferSelect;
export type InsertMessage = typeof messages.$inferInsert;

// Encontros de combate
export const encounters = mysqlTable("encounters", {
  id: varchar("id", { length: 64 }).primaryKey(),
  campaignId: varchar("campaignId", { length: 64 }).notNull(),
  name: varchar("name", { length: 255 }),
  isActive: mysqlEnum("isActive", ["true", "false"]).default("true").notNull(),
  turnOrder: text("turnOrder"), // JSON array de IDs
  currentTurn: varchar("currentTurn", { length: 10 }).default("0"),
  round: varchar("round", { length: 10 }).default("1"),
  encounterNotes: text("encounterNotes"), // JSON array
  createdAt: timestamp("createdAt").defaultNow(),
});

export type Encounter = typeof encounters.$inferSelect;
export type InsertEncounter = typeof encounters.$inferInsert;

// Entidades de combate (jogadores e monstros)
export const combatEntities = mysqlTable("combatEntities", {
  id: varchar("id", { length: 64 }).primaryKey(),
  encounterId: varchar("encounterId", { length: 64 }).notNull(),
  characterId: varchar("characterId", { length: 64 }),
  name: varchar("name", { length: 255 }).notNull(),
  entityType: mysqlEnum("entityType", ["player", "monster", "npc"]).notNull(),
  hp: varchar("hp", { length: 10 }).notNull(),
  maxHp: varchar("maxHp", { length: 10 }).notNull(),
  ac: varchar("ac", { length: 10 }).notNull(),
  initiative: varchar("initiative", { length: 10 }).notNull(),
  conditions: text("conditions"), // JSON array
  position: varchar("position", { length: 10 }),
  createdAt: timestamp("createdAt").defaultNow(),
});

export type CombatEntity = typeof combatEntities.$inferSelect;
export type InsertCombatEntity = typeof combatEntities.$inferInsert;

// Itens do inventário
export const items = mysqlTable("items", {
  id: varchar("id", { length: 64 }).primaryKey(),
  characterId: varchar("characterId", { length: 64 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  imageUrl: text("imageUrl"),
  itemType: mysqlEnum("itemType", ["weapon", "armor", "potion", "tool", "treasure", "other"]).notNull(),
  quantity: varchar("quantity", { length: 10 }).default("1"),
  equipped: mysqlEnum("equipped", ["true", "false"]).default("false").notNull(),
  properties: text("properties"), // JSON: damage, bonus, etc
  createdAt: timestamp("createdAt").defaultNow(),
});

export type Item = typeof items.$inferSelect;
export type InsertItem = typeof items.$inferInsert;

// Locais visitados (para mapas)
export const locations = mysqlTable("locations", {
  id: varchar("id", { length: 64 }).primaryKey(),
  campaignId: varchar("campaignId", { length: 64 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  imageUrl: text("imageUrl"),
  locationType: mysqlEnum("locationType", ["city", "dungeon", "wilderness", "building", "other"]).notNull(),
  visitedAt: timestamp("visitedAt").defaultNow(),
});

export type Location = typeof locations.$inferSelect;
export type InsertLocation = typeof locations.$inferInsert;

// NPCs conhecidos
export const npcs = mysqlTable("npcs", {
  id: varchar("id", { length: 64 }).primaryKey(),
  campaignId: varchar("campaignId", { length: 64 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  imageUrl: text("imageUrl"),
  relationship: varchar("relationship", { length: 100 }), // ally, enemy, neutral
  metAt: timestamp("metAt").defaultNow(),
});

export type Npc = typeof npcs.$inferSelect;
export type InsertNpc = typeof npcs.$inferInsert;

// Entradas do diário
export const journalEntries = mysqlTable("journalEntries", {
  id: varchar("id", { length: 64 }).primaryKey(),
  campaignId: varchar("campaignId", { length: 64 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  content: text("content").notNull(),
  sessionNumber: varchar("sessionNumber", { length: 10 }),
  createdAt: timestamp("createdAt").defaultNow(),
});

export type JournalEntry = typeof journalEntries.$inferSelect;
export type InsertJournalEntry = typeof journalEntries.$inferInsert;

// Conquistas
export const achievements = mysqlTable("achievements", {
  id: varchar("id", { length: 64 }).primaryKey(),
  campaignId: varchar("campaignId", { length: 64 }).notNull(),
  characterId: varchar("characterId", { length: 64 }),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  iconType: varchar("iconType", { length: 50 }), // sword, shield, star, etc
  unlockedAt: timestamp("unlockedAt").defaultNow(),
});

export type Achievement = typeof achievements.$inferSelect;
export type InsertAchievement = typeof achievements.$inferInsert;

// Rolagens de dados
export const diceRolls = mysqlTable("diceRolls", {
  id: varchar("id", { length: 64 }).primaryKey(),
  campaignId: varchar("campaignId", { length: 64 }).notNull(),
  characterId: varchar("characterId", { length: 64 }),
  diceType: varchar("diceType", { length: 10 }).notNull(), // d20, d12, d10, d8, d6, d4
  result: varchar("result", { length: 10 }).notNull(),
  modifier: varchar("modifier", { length: 10 }).default("0"),
  purpose: varchar("purpose", { length: 255 }), // attack, skill check, saving throw
  createdAt: timestamp("createdAt").defaultNow(),
});

export type DiceRoll = typeof diceRolls.$inferSelect;
export type InsertDiceRoll = typeof diceRolls.$inferInsert;
