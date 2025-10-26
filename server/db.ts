import { eq, sql, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.id || typeof user.id !== 'string' || user.id.trim() === '') {
    console.error("[Database] Invalid user ID:", user.id, "Type:", typeof user.id);
    throw new Error("User ID is required for upsert and must be a non-empty string");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    console.log("[Database] Upserting user with ID:", user.id);
    const values: InsertUser = {
      id: user.id.trim(),
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.id === ENV.ownerId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUser(id: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Campanhas
import { campaigns, campaignMembers, characters, messages, encounters, combatEntities, Campaign, InsertCampaign, CampaignMember, InsertCampaignMember, Character, InsertCharacter, Message, InsertMessage, Encounter, InsertEncounter, CombatEntity, InsertCombatEntity } from "../drizzle/schema";
import { nanoid } from "nanoid";

export async function createCampaign(data: { name: string; description?: string; ownerId: string }): Promise<Campaign> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const campaign: InsertCampaign = {
    id: nanoid(),
    name: data.name,
    description: data.description,
    ownerId: data.ownerId,
    shareCode: nanoid(8),
  };

  await db.insert(campaigns).values(campaign);
  return campaign as Campaign;
}

export async function getCampaignsByUser(userId: string): Promise<Campaign[]> {
  const db = await getDb();
  if (!db) return [];

  // Buscar campanhas onde o usuário é owner ou membro
  const ownedCampaigns = await db.select().from(campaigns).where(eq(campaigns.ownerId, userId));
  
  const membershipRecords = await db.select().from(campaignMembers).where(eq(campaignMembers.userId, userId));
  const memberCampaignIds = membershipRecords.map(m => m.campaignId);
  
  let memberCampaigns: Campaign[] = [];
  if (memberCampaignIds.length > 0) {
    memberCampaigns = await db.select().from(campaigns).where(inArray(campaigns.id, memberCampaignIds));
  }
  
  // Combinar e remover duplicatas
  const allCampaigns = [...ownedCampaigns, ...memberCampaigns];
  const uniqueCampaigns = allCampaigns.filter((campaign, index, self) => 
    index === self.findIndex(c => c.id === campaign.id)
  );
  
  return uniqueCampaigns;
}

export async function getCampaignByShareCode(shareCode: string): Promise<Campaign | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(campaigns).where(eq(campaigns.shareCode, shareCode)).limit(1);
  return result[0];
}

export async function joinCampaign(campaignId: string, userId: string): Promise<CampaignMember> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Verificar se já é membro
  const existing = await db.select().from(campaignMembers)
    .where(sql`${campaignMembers.campaignId} = ${campaignId} AND ${campaignMembers.userId} = ${userId}`)
    .limit(1);
  
  if (existing.length > 0) {
    return existing[0];
  }

  const member: InsertCampaignMember = {
    id: nanoid(),
    campaignId,
    userId,
    role: "player",
  };

  await db.insert(campaignMembers).values(member);
  return member as CampaignMember;
}

export async function getCampaignById(id: string): Promise<Campaign | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(campaigns).where(eq(campaigns.id, id)).limit(1);
  return result[0];
}

export async function deleteCampaign(campaignId: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Deletar campanha (isso vai deletar em cascata mensagens, personagens, etc)
  await db.delete(campaigns).where(eq(campaigns.id, campaignId));
}

// Personagens
export async function createCharacter(data: Omit<InsertCharacter, 'id'>): Promise<Character> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const character: InsertCharacter = {
    ...data,
    id: nanoid(),
  };

  await db.insert(characters).values(character);
  return character as Character;
}

export async function getCharactersByCampaign(campaignId: string): Promise<Character[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(characters).where(eq(characters.campaignId, campaignId));
}

export async function getCharacterByUserAndCampaign(userId: string, campaignId: string): Promise<Character | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const { and } = await import("drizzle-orm");
  const result = await db.select().from(characters).where(
    and(
      eq(characters.userId, userId),
      eq(characters.campaignId, campaignId)
    )
  ).limit(1);
  return result[0];
}

// Mensagens
export async function createMessage(data: Omit<InsertMessage, 'id'>): Promise<Message> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const message: InsertMessage = {
    ...data,
    id: nanoid(),
  };

  await db.insert(messages).values(message);
  return message as Message;
}

export async function getMessagesByCampaign(campaignId: string, limit: number = 100): Promise<Message[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(messages).where(eq(messages.campaignId, campaignId)).limit(limit);
}

// Combate
export async function createEncounter(data: { campaignId: string; name?: string }): Promise<Encounter> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const encounter: InsertEncounter = {
    id: nanoid(),
    campaignId: data.campaignId,
    name: data.name,
  };

  await db.insert(encounters).values(encounter);
  return encounter as Encounter;
}

export async function getActiveEncounter(campaignId: string): Promise<Encounter | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const { and } = await import("drizzle-orm");
  const result = await db.select().from(encounters).where(
    and(
      eq(encounters.campaignId, campaignId),
      eq(encounters.isActive, "true")
    )
  ).limit(1);
  return result[0];
}

export async function getCombatEntitiesByEncounter(encounterId: string): Promise<CombatEntity[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(combatEntities).where(eq(combatEntities.encounterId, encounterId));
}
