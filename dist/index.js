// server/_core/index.ts
import "dotenv/config";
import express2 from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";

// shared/const.ts
var COOKIE_NAME = "app_session_id";
var ONE_YEAR_MS = 1e3 * 60 * 60 * 24 * 365;
var AXIOS_TIMEOUT_MS = 3e4;
var UNAUTHED_ERR_MSG = "Please login (10001)";
var NOT_ADMIN_ERR_MSG = "You do not have required permission (10002)";

// server/db.ts
import { eq, sql, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";

// drizzle/schema.ts
import { mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";
var users = mysqlTable("users", {
  id: varchar("id", { length: 64 }).primaryKey(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow()
});
var campaigns = mysqlTable("campaigns", {
  id: varchar("id", { length: 64 }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  ownerId: varchar("ownerId", { length: 64 }).notNull(),
  shareCode: varchar("shareCode", { length: 32 }).unique(),
  isActive: mysqlEnum("isActive", ["true", "false"]).default("true").notNull(),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow()
});
var campaignMembers = mysqlTable("campaignMembers", {
  id: varchar("id", { length: 64 }).primaryKey(),
  campaignId: varchar("campaignId", { length: 64 }).notNull(),
  userId: varchar("userId", { length: 64 }).notNull(),
  role: mysqlEnum("role", ["owner", "player"]).default("player").notNull(),
  joinedAt: timestamp("joinedAt").defaultNow()
});
var characters = mysqlTable("characters", {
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
  stats: text("stats"),
  // JSON: { str, dex, con, int, wis, cha }
  inventory: text("inventory"),
  // JSON array
  spells: text("spells"),
  // JSON array
  portraitUrl: text("portraitUrl"),
  // URL da imagem do personagem
  experience: varchar("experience", { length: 10 }).default("0"),
  proficiencies: text("proficiencies"),
  // JSON array
  createdAt: timestamp("createdAt").defaultNow()
});
var messages = mysqlTable("messages", {
  id: varchar("id", { length: 64 }).primaryKey(),
  campaignId: varchar("campaignId", { length: 64 }).notNull(),
  userId: varchar("userId", { length: 64 }),
  characterId: varchar("characterId", { length: 64 }),
  content: text("content").notNull(),
  type: mysqlEnum("type", ["player", "dm", "system", "combat"]).default("player").notNull(),
  createdAt: timestamp("createdAt").defaultNow()
});
var encounters = mysqlTable("encounters", {
  id: varchar("id", { length: 64 }).primaryKey(),
  campaignId: varchar("campaignId", { length: 64 }).notNull(),
  name: varchar("name", { length: 255 }),
  isActive: mysqlEnum("isActive", ["true", "false"]).default("true").notNull(),
  turnOrder: text("turnOrder"),
  // JSON array de IDs
  currentTurn: varchar("currentTurn", { length: 10 }).default("0"),
  round: varchar("round", { length: 10 }).default("1"),
  encounterNotes: text("encounterNotes"),
  // JSON array
  createdAt: timestamp("createdAt").defaultNow()
});
var combatEntities = mysqlTable("combatEntities", {
  id: varchar("id", { length: 64 }).primaryKey(),
  encounterId: varchar("encounterId", { length: 64 }).notNull(),
  characterId: varchar("characterId", { length: 64 }),
  name: varchar("name", { length: 255 }).notNull(),
  entityType: mysqlEnum("entityType", ["player", "monster", "npc"]).notNull(),
  hp: varchar("hp", { length: 10 }).notNull(),
  maxHp: varchar("maxHp", { length: 10 }).notNull(),
  ac: varchar("ac", { length: 10 }).notNull(),
  initiative: varchar("initiative", { length: 10 }).notNull(),
  conditions: text("conditions"),
  // JSON array
  position: varchar("position", { length: 10 }),
  createdAt: timestamp("createdAt").defaultNow()
});
var items = mysqlTable("items", {
  id: varchar("id", { length: 64 }).primaryKey(),
  characterId: varchar("characterId", { length: 64 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  imageUrl: text("imageUrl"),
  itemType: mysqlEnum("itemType", ["weapon", "armor", "potion", "tool", "treasure", "other"]).notNull(),
  quantity: varchar("quantity", { length: 10 }).default("1"),
  equipped: mysqlEnum("equipped", ["true", "false"]).default("false").notNull(),
  properties: text("properties"),
  // JSON: damage, bonus, etc
  createdAt: timestamp("createdAt").defaultNow()
});
var locations = mysqlTable("locations", {
  id: varchar("id", { length: 64 }).primaryKey(),
  campaignId: varchar("campaignId", { length: 64 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  imageUrl: text("imageUrl"),
  locationType: mysqlEnum("locationType", ["city", "dungeon", "wilderness", "building", "other"]).notNull(),
  visitedAt: timestamp("visitedAt").defaultNow()
});
var npcs = mysqlTable("npcs", {
  id: varchar("id", { length: 64 }).primaryKey(),
  campaignId: varchar("campaignId", { length: 64 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  imageUrl: text("imageUrl"),
  relationship: varchar("relationship", { length: 100 }),
  // ally, enemy, neutral
  metAt: timestamp("metAt").defaultNow()
});
var journalEntries = mysqlTable("journalEntries", {
  id: varchar("id", { length: 64 }).primaryKey(),
  campaignId: varchar("campaignId", { length: 64 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  content: text("content").notNull(),
  sessionNumber: varchar("sessionNumber", { length: 10 }),
  createdAt: timestamp("createdAt").defaultNow()
});
var achievements = mysqlTable("achievements", {
  id: varchar("id", { length: 64 }).primaryKey(),
  campaignId: varchar("campaignId", { length: 64 }).notNull(),
  characterId: varchar("characterId", { length: 64 }),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  iconType: varchar("iconType", { length: 50 }),
  // sword, shield, star, etc
  unlockedAt: timestamp("unlockedAt").defaultNow()
});
var diceRolls = mysqlTable("diceRolls", {
  id: varchar("id", { length: 64 }).primaryKey(),
  campaignId: varchar("campaignId", { length: 64 }).notNull(),
  characterId: varchar("characterId", { length: 64 }),
  diceType: varchar("diceType", { length: 10 }).notNull(),
  // d20, d12, d10, d8, d6, d4
  result: varchar("result", { length: 10 }).notNull(),
  modifier: varchar("modifier", { length: 10 }).default("0"),
  purpose: varchar("purpose", { length: 255 }),
  // attack, skill check, saving throw
  createdAt: timestamp("createdAt").defaultNow()
});

// server/_core/env.ts
var ENV = {
  appId: process.env.VITE_APP_ID ?? "",
  cookieSecret: process.env.JWT_SECRET ?? "",
  databaseUrl: process.env.DATABASE_URL ?? "",
  oAuthServerUrl: process.env.OAUTH_SERVER_URL ?? "",
  ownerId: process.env.OWNER_OPEN_ID ?? "",
  isProduction: process.env.NODE_ENV === "production",
  forgeApiUrl: process.env.BUILT_IN_FORGE_API_URL ?? "",
  forgeApiKey: process.env.BUILT_IN_FORGE_API_KEY ?? ""
};

// server/db.ts
import { nanoid } from "nanoid";
var _db = null;
async function getDb() {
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
async function upsertUser(user) {
  if (!user.id || typeof user.id !== "string" || user.id.trim() === "") {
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
    const values = {
      id: user.id.trim()
    };
    const updateSet = {};
    const textFields = ["name", "email", "loginMethod"];
    const assignNullable = (field) => {
      const value = user[field];
      if (value === void 0) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);
    if (user.lastSignedIn !== void 0) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== void 0) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.id === ENV.ownerId) {
      values.role = "admin";
      updateSet.role = "admin";
    }
    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = /* @__PURE__ */ new Date();
    }
    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}
async function getUser(id) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return void 0;
  }
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : void 0;
}
async function createCampaign(data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const campaign = {
    id: nanoid(),
    name: data.name,
    description: data.description,
    ownerId: data.ownerId,
    shareCode: nanoid(8)
  };
  await db.insert(campaigns).values(campaign);
  return campaign;
}
async function getCampaignsByUser(userId) {
  const db = await getDb();
  if (!db) return [];
  const ownedCampaigns = await db.select().from(campaigns).where(eq(campaigns.ownerId, userId));
  const membershipRecords = await db.select().from(campaignMembers).where(eq(campaignMembers.userId, userId));
  const memberCampaignIds = membershipRecords.map((m) => m.campaignId);
  let memberCampaigns = [];
  if (memberCampaignIds.length > 0) {
    memberCampaigns = await db.select().from(campaigns).where(inArray(campaigns.id, memberCampaignIds));
  }
  const allCampaigns = [...ownedCampaigns, ...memberCampaigns];
  const uniqueCampaigns = allCampaigns.filter(
    (campaign, index, self) => index === self.findIndex((c) => c.id === campaign.id)
  );
  return uniqueCampaigns;
}
async function getCampaignByShareCode(shareCode) {
  const db = await getDb();
  if (!db) return void 0;
  const result = await db.select().from(campaigns).where(eq(campaigns.shareCode, shareCode)).limit(1);
  return result[0];
}
async function joinCampaign(campaignId, userId) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const existing = await db.select().from(campaignMembers).where(sql`${campaignMembers.campaignId} = ${campaignId} AND ${campaignMembers.userId} = ${userId}`).limit(1);
  if (existing.length > 0) {
    return existing[0];
  }
  const member = {
    id: nanoid(),
    campaignId,
    userId,
    role: "player"
  };
  await db.insert(campaignMembers).values(member);
  return member;
}
async function getCampaignById(id) {
  const db = await getDb();
  if (!db) return void 0;
  const result = await db.select().from(campaigns).where(eq(campaigns.id, id)).limit(1);
  return result[0];
}
async function deleteCampaign(campaignId) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(campaigns).where(eq(campaigns.id, campaignId));
}
async function createCharacter(data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const character = {
    ...data,
    id: nanoid()
  };
  await db.insert(characters).values(character);
  return character;
}
async function getCharactersByCampaign(campaignId) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(characters).where(eq(characters.campaignId, campaignId));
}
async function getCharacterByUserAndCampaign(userId, campaignId) {
  const db = await getDb();
  if (!db) return void 0;
  const { and } = await import("drizzle-orm");
  const result = await db.select().from(characters).where(
    and(
      eq(characters.userId, userId),
      eq(characters.campaignId, campaignId)
    )
  ).limit(1);
  return result[0];
}
async function createMessage(data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const message = {
    ...data,
    id: nanoid()
  };
  await db.insert(messages).values(message);
  return message;
}
async function getMessagesByCampaign(campaignId, limit = 100) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(messages).where(eq(messages.campaignId, campaignId)).limit(limit);
}
async function createEncounter(data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const encounter = {
    id: nanoid(),
    campaignId: data.campaignId,
    name: data.name
  };
  await db.insert(encounters).values(encounter);
  return encounter;
}
async function getActiveEncounter(campaignId) {
  const db = await getDb();
  if (!db) return void 0;
  const { and } = await import("drizzle-orm");
  const result = await db.select().from(encounters).where(
    and(
      eq(encounters.campaignId, campaignId),
      eq(encounters.isActive, "true")
    )
  ).limit(1);
  return result[0];
}
async function getCombatEntitiesByEncounter(encounterId) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(combatEntities).where(eq(combatEntities.encounterId, encounterId));
}

// server/_core/cookies.ts
function isSecureRequest(req) {
  if (req.protocol === "https") return true;
  const forwardedProto = req.headers["x-forwarded-proto"];
  if (!forwardedProto) return false;
  const protoList = Array.isArray(forwardedProto) ? forwardedProto : forwardedProto.split(",");
  return protoList.some((proto) => proto.trim().toLowerCase() === "https");
}
function getSessionCookieOptions(req) {
  return {
    httpOnly: true,
    path: "/",
    sameSite: "none",
    secure: isSecureRequest(req)
  };
}

// shared/_core/errors.ts
var HttpError = class extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.name = "HttpError";
  }
};
var ForbiddenError = (msg) => new HttpError(403, msg);

// server/_core/sdk.ts
import axios from "axios";
import { parse as parseCookieHeader } from "cookie";
import { SignJWT, jwtVerify } from "jose";
var isNonEmptyString = (value) => typeof value === "string" && value.length > 0;
var EXCHANGE_TOKEN_PATH = `/webdev.v1.WebDevAuthPublicService/ExchangeToken`;
var GET_USER_INFO_PATH = `/webdev.v1.WebDevAuthPublicService/GetUserInfo`;
var GET_USER_INFO_WITH_JWT_PATH = `/webdev.v1.WebDevAuthPublicService/GetUserInfoWithJwt`;
var OAuthService = class {
  constructor(client) {
    this.client = client;
    console.log("[OAuth] Initialized with baseURL:", ENV.oAuthServerUrl);
    if (!ENV.oAuthServerUrl) {
      console.error(
        "[OAuth] ERROR: OAUTH_SERVER_URL is not configured! Set OAUTH_SERVER_URL environment variable."
      );
    }
  }
  decodeState(state) {
    const redirectUri = atob(state);
    return redirectUri;
  }
  async getTokenByCode(code, state) {
    const payload = {
      clientId: ENV.appId,
      grantType: "authorization_code",
      code,
      redirectUri: this.decodeState(state)
    };
    const { data } = await this.client.post(
      EXCHANGE_TOKEN_PATH,
      payload
    );
    return data;
  }
  async getUserInfoByToken(token) {
    const { data } = await this.client.post(
      GET_USER_INFO_PATH,
      {
        accessToken: token.accessToken
      }
    );
    return data;
  }
};
var createOAuthHttpClient = () => axios.create({
  baseURL: ENV.oAuthServerUrl,
  timeout: AXIOS_TIMEOUT_MS
});
var SDKServer = class {
  client;
  oauthService;
  constructor(client = createOAuthHttpClient()) {
    this.client = client;
    this.oauthService = new OAuthService(this.client);
  }
  deriveLoginMethod(platforms, fallback) {
    if (fallback && fallback.length > 0) return fallback;
    if (!Array.isArray(platforms) || platforms.length === 0) return null;
    const set = new Set(
      platforms.filter((p) => typeof p === "string")
    );
    if (set.has("REGISTERED_PLATFORM_EMAIL")) return "email";
    if (set.has("REGISTERED_PLATFORM_GOOGLE")) return "google";
    if (set.has("REGISTERED_PLATFORM_APPLE")) return "apple";
    if (set.has("REGISTERED_PLATFORM_MICROSOFT") || set.has("REGISTERED_PLATFORM_AZURE"))
      return "microsoft";
    if (set.has("REGISTERED_PLATFORM_GITHUB")) return "github";
    const first = Array.from(set)[0];
    return first ? first.toLowerCase() : null;
  }
  /**
   * Exchange OAuth authorization code for access token
   * @example
   * const tokenResponse = await sdk.exchangeCodeForToken(code, state);
   */
  async exchangeCodeForToken(code, state) {
    return this.oauthService.getTokenByCode(code, state);
  }
  /**
   * Get user information using access token
   * @example
   * const userInfo = await sdk.getUserInfo(tokenResponse.accessToken);
   */
  async getUserInfo(accessToken) {
    const data = await this.oauthService.getUserInfoByToken({
      accessToken
    });
    const loginMethod = this.deriveLoginMethod(
      data?.platforms,
      data?.platform ?? data.platform ?? null
    );
    return {
      ...data,
      platform: loginMethod,
      loginMethod
    };
  }
  parseCookies(cookieHeader) {
    if (!cookieHeader) {
      return /* @__PURE__ */ new Map();
    }
    const parsed = parseCookieHeader(cookieHeader);
    return new Map(Object.entries(parsed));
  }
  getSessionSecret() {
    const secret = ENV.cookieSecret;
    return new TextEncoder().encode(secret);
  }
  /**
   * Create a session token for a user ID
   * @example
   * const sessionToken = await sdk.createSessionToken(userInfo.id);
   */
  async createSessionToken(userId, options = {}) {
    return this.signSession(
      {
        openId: userId,
        appId: ENV.appId,
        name: options.name || ""
      },
      options
    );
  }
  async signSession(payload, options = {}) {
    const issuedAt = Date.now();
    const expiresInMs = options.expiresInMs ?? ONE_YEAR_MS;
    const expirationSeconds = Math.floor((issuedAt + expiresInMs) / 1e3);
    const secretKey = this.getSessionSecret();
    return new SignJWT({
      openId: payload.openId,
      appId: payload.appId,
      name: payload.name
    }).setProtectedHeader({ alg: "HS256", typ: "JWT" }).setExpirationTime(expirationSeconds).sign(secretKey);
  }
  async verifySession(cookieValue) {
    if (!cookieValue) {
      console.warn("[Auth] Missing session cookie");
      return null;
    }
    try {
      const secretKey = this.getSessionSecret();
      const { payload } = await jwtVerify(cookieValue, secretKey, {
        algorithms: ["HS256"]
      });
      const { openId, appId, name } = payload;
      if (!isNonEmptyString(openId) || !isNonEmptyString(appId) || !isNonEmptyString(name)) {
        console.warn("[Auth] Session payload missing required fields");
        return null;
      }
      return {
        openId,
        appId,
        name
      };
    } catch (error) {
      console.warn("[Auth] Session verification failed", String(error));
      return null;
    }
  }
  async getUserInfoWithJwt(jwtToken) {
    const payload = {
      jwtToken,
      projectId: ENV.appId
    };
    const { data } = await this.client.post(
      GET_USER_INFO_WITH_JWT_PATH,
      payload
    );
    const loginMethod = this.deriveLoginMethod(
      data?.platforms,
      data?.platform ?? data.platform ?? null
    );
    return {
      ...data,
      platform: loginMethod,
      loginMethod
    };
  }
  async authenticateRequest(req) {
    const cookies = this.parseCookies(req.headers.cookie);
    const sessionCookie = cookies.get(COOKIE_NAME);
    const session = await this.verifySession(sessionCookie);
    if (!session) {
      throw ForbiddenError("Invalid session cookie");
    }
    const sessionUserId = session.openId;
    const signedInAt = /* @__PURE__ */ new Date();
    let user = await getUser(sessionUserId);
    if (!user) {
      try {
        const userInfo = await this.getUserInfoWithJwt(sessionCookie ?? "");
        await upsertUser({
          id: userInfo.openId,
          name: userInfo.name || null,
          email: userInfo.email ?? null,
          loginMethod: userInfo.loginMethod ?? userInfo.platform ?? null,
          lastSignedIn: signedInAt
        });
        user = await getUser(userInfo.openId);
      } catch (error) {
        console.error("[Auth] Failed to sync user from OAuth:", error);
        throw ForbiddenError("Failed to sync user info");
      }
    }
    if (!user) {
      throw ForbiddenError("User not found");
    }
    await upsertUser({
      id: user.id,
      lastSignedIn: signedInAt
    });
    return user;
  }
};
var sdk = new SDKServer();

// server/_core/oauth.ts
function getQueryParam(req, key) {
  const value = req.query[key];
  return typeof value === "string" ? value : void 0;
}
function registerOAuthRoutes(app) {
  app.get("/api/oauth/callback", async (req, res) => {
    const code = getQueryParam(req, "code");
    const state = getQueryParam(req, "state");
    if (!code || !state) {
      res.status(400).json({ error: "code and state are required" });
      return;
    }
    try {
      const tokenResponse = await sdk.exchangeCodeForToken(code, state);
      const userInfo = await sdk.getUserInfo(tokenResponse.accessToken);
      if (!userInfo.openId) {
        res.status(400).json({ error: "openId missing from user info" });
        return;
      }
      await upsertUser({
        id: userInfo.openId,
        name: userInfo.name || null,
        email: userInfo.email ?? null,
        loginMethod: userInfo.loginMethod ?? userInfo.platform ?? null,
        lastSignedIn: /* @__PURE__ */ new Date()
      });
      const sessionToken = await sdk.createSessionToken(userInfo.openId, {
        name: userInfo.name || "",
        expiresInMs: ONE_YEAR_MS
      });
      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: ONE_YEAR_MS });
      res.redirect(302, "/");
    } catch (error) {
      console.error("[OAuth] Callback failed", error);
      res.status(500).json({ error: "OAuth callback failed" });
    }
  });
}

// server/_core/systemRouter.ts
import { z } from "zod";

// server/_core/notification.ts
import { TRPCError } from "@trpc/server";
var TITLE_MAX_LENGTH = 1200;
var CONTENT_MAX_LENGTH = 2e4;
var trimValue = (value) => value.trim();
var isNonEmptyString2 = (value) => typeof value === "string" && value.trim().length > 0;
var buildEndpointUrl = (baseUrl) => {
  const normalizedBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  return new URL(
    "webdevtoken.v1.WebDevService/SendNotification",
    normalizedBase
  ).toString();
};
var validatePayload = (input) => {
  if (!isNonEmptyString2(input.title)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Notification title is required."
    });
  }
  if (!isNonEmptyString2(input.content)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Notification content is required."
    });
  }
  const title = trimValue(input.title);
  const content = trimValue(input.content);
  if (title.length > TITLE_MAX_LENGTH) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `Notification title must be at most ${TITLE_MAX_LENGTH} characters.`
    });
  }
  if (content.length > CONTENT_MAX_LENGTH) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `Notification content must be at most ${CONTENT_MAX_LENGTH} characters.`
    });
  }
  return { title, content };
};
async function notifyOwner(payload) {
  const { title, content } = validatePayload(payload);
  if (!ENV.forgeApiUrl) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Notification service URL is not configured."
    });
  }
  if (!ENV.forgeApiKey) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Notification service API key is not configured."
    });
  }
  const endpoint = buildEndpointUrl(ENV.forgeApiUrl);
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        accept: "application/json",
        authorization: `Bearer ${ENV.forgeApiKey}`,
        "content-type": "application/json",
        "connect-protocol-version": "1"
      },
      body: JSON.stringify({ title, content })
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.warn(
        `[Notification] Failed to notify owner (${response.status} ${response.statusText})${detail ? `: ${detail}` : ""}`
      );
      return false;
    }
    return true;
  } catch (error) {
    console.warn("[Notification] Error calling notification service:", error);
    return false;
  }
}

// server/_core/trpc.ts
import { initTRPC, TRPCError as TRPCError2 } from "@trpc/server";
import superjson from "superjson";
var t = initTRPC.context().create({
  transformer: superjson
});
var router = t.router;
var publicProcedure = t.procedure;
var requireUser = t.middleware(async (opts) => {
  const { ctx, next } = opts;
  if (!ctx.user) {
    throw new TRPCError2({ code: "UNAUTHORIZED", message: UNAUTHED_ERR_MSG });
  }
  return next({
    ctx: {
      ...ctx,
      user: ctx.user
    }
  });
});
var protectedProcedure = t.procedure.use(requireUser);
var adminProcedure = t.procedure.use(
  t.middleware(async (opts) => {
    const { ctx, next } = opts;
    if (!ctx.user || ctx.user.role !== "admin") {
      throw new TRPCError2({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
    }
    return next({
      ctx: {
        ...ctx,
        user: ctx.user
      }
    });
  })
);

// server/_core/systemRouter.ts
var systemRouter = router({
  health: publicProcedure.input(
    z.object({
      timestamp: z.number().min(0, "timestamp cannot be negative")
    })
  ).query(() => ({
    ok: true
  })),
  notifyOwner: adminProcedure.input(
    z.object({
      title: z.string().min(1, "title is required"),
      content: z.string().min(1, "content is required")
    })
  ).mutation(async ({ input }) => {
    const delivered = await notifyOwner(input);
    return {
      success: delivered
    };
  })
});

// server/routers/extended.ts
import { z as z2 } from "zod";

// server/db_extended.ts
import { eq as eq2 } from "drizzle-orm";
import { nanoid as nanoid2 } from "nanoid";
async function createItem(data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const item = {
    ...data,
    id: nanoid2()
  };
  await db.insert(items).values(item);
  return item;
}
async function getItemsByCharacter(characterId) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(items).where(eq2(items.characterId, characterId));
}
async function deleteItem(itemId) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(items).where(eq2(items.id, itemId));
}
async function getLocationsByCampaign(campaignId) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(locations).where(eq2(locations.campaignId, campaignId));
}
async function getNpcsByCampaign(campaignId) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(npcs).where(eq2(npcs.campaignId, campaignId));
}
async function createJournalEntry(data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const entry = {
    ...data,
    id: nanoid2()
  };
  await db.insert(journalEntries).values(entry);
  return entry;
}
async function getJournalEntriesByCampaign(campaignId) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(journalEntries).where(eq2(journalEntries.campaignId, campaignId));
}
async function createAchievement(data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const achievement = {
    ...data,
    id: nanoid2()
  };
  await db.insert(achievements).values(achievement);
  return achievement;
}
async function getAchievementsByCampaign(campaignId) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(achievements).where(eq2(achievements.campaignId, campaignId));
}
async function createDiceRoll(data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const roll = {
    ...data,
    id: nanoid2()
  };
  await db.insert(diceRolls).values(roll);
  return roll;
}
async function getDiceRollsByCampaign(campaignId, limit) {
  const db = await getDb();
  if (!db) return [];
  let query = db.select().from(diceRolls).where(eq2(diceRolls.campaignId, campaignId));
  if (limit) {
    query = query.limit(limit);
  }
  return await query;
}

// server/storage.ts
function getStorageConfig() {
  const baseUrl = ENV.forgeApiUrl;
  const apiKey = ENV.forgeApiKey;
  if (!baseUrl || !apiKey) {
    throw new Error(
      "Storage proxy credentials missing: set BUILT_IN_FORGE_API_URL and BUILT_IN_FORGE_API_KEY"
    );
  }
  return { baseUrl: baseUrl.replace(/\/+$/, ""), apiKey };
}
function buildUploadUrl(baseUrl, relKey) {
  const url = new URL("v1/storage/upload", ensureTrailingSlash(baseUrl));
  url.searchParams.set("path", normalizeKey(relKey));
  return url;
}
function ensureTrailingSlash(value) {
  return value.endsWith("/") ? value : `${value}/`;
}
function normalizeKey(relKey) {
  return relKey.replace(/^\/+/, "");
}
function toFormData(data, contentType, fileName) {
  const blob = typeof data === "string" ? new Blob([data], { type: contentType }) : new Blob([data], { type: contentType });
  const form = new FormData();
  form.append("file", blob, fileName || "file");
  return form;
}
function buildAuthHeaders(apiKey) {
  return { Authorization: `Bearer ${apiKey}` };
}
async function storagePut(relKey, data, contentType = "application/octet-stream") {
  const { baseUrl, apiKey } = getStorageConfig();
  const key = normalizeKey(relKey);
  const uploadUrl = buildUploadUrl(baseUrl, key);
  const formData = toFormData(data, contentType, key.split("/").pop() ?? key);
  const response = await fetch(uploadUrl, {
    method: "POST",
    headers: buildAuthHeaders(apiKey),
    body: formData
  });
  if (!response.ok) {
    const message = await response.text().catch(() => response.statusText);
    throw new Error(
      `Storage upload failed (${response.status} ${response.statusText}): ${message}`
    );
  }
  const url = (await response.json()).url;
  return { key, url };
}

// server/_core/imageGeneration.ts
async function generateImage(options) {
  if (!ENV.forgeApiUrl) {
    throw new Error("BUILT_IN_FORGE_API_URL is not configured");
  }
  if (!ENV.forgeApiKey) {
    throw new Error("BUILT_IN_FORGE_API_KEY is not configured");
  }
  const baseUrl = ENV.forgeApiUrl.endsWith("/") ? ENV.forgeApiUrl : `${ENV.forgeApiUrl}/`;
  const fullUrl = new URL(
    "images.v1.ImageService/GenerateImage",
    baseUrl
  ).toString();
  const response = await fetch(fullUrl, {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "connect-protocol-version": "1",
      authorization: `Bearer ${ENV.forgeApiKey}`
    },
    body: JSON.stringify({
      prompt: options.prompt,
      original_images: options.originalImages || []
    })
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(
      `Image generation request failed (${response.status} ${response.statusText})${detail ? `: ${detail}` : ""}`
    );
  }
  const result = await response.json();
  const base64Data = result.image.b64Json;
  const buffer = Buffer.from(base64Data, "base64");
  const { url } = await storagePut(
    `generated/${Date.now()}.png`,
    buffer,
    result.image.mimeType
  );
  return {
    url
  };
}

// server/routers/extended.ts
var extendedRouter = router({
  // === ITEMS ===
  items: router({
    create: protectedProcedure.input(z2.object({
      characterId: z2.string(),
      name: z2.string(),
      description: z2.string().optional(),
      itemType: z2.enum(["weapon", "armor", "potion", "tool", "treasure", "other"]),
      quantity: z2.string().optional()
    })).mutation(async ({ input }) => {
      let imageUrl;
      try {
        const imagePrompt = `Fantasy RPG item: ${input.name}. ${input.description || ""}. Item type: ${input.itemType}. High quality, detailed, game asset style.`;
        const imageResult = await generateImage({ prompt: imagePrompt });
        imageUrl = imageResult.url;
      } catch (error) {
        console.error("Erro ao gerar imagem do item:", error);
      }
      return await createItem({
        ...input,
        imageUrl
      });
    }),
    list: protectedProcedure.input(z2.object({ characterId: z2.string() })).query(async ({ input }) => {
      return await getItemsByCharacter(input.characterId);
    }),
    delete: protectedProcedure.input(z2.object({ itemId: z2.string() })).mutation(async ({ input }) => {
      await deleteItem(input.itemId);
      return { success: true };
    })
  }),
  // === DICE ROLLS ===
  dice: router({
    roll: protectedProcedure.input(z2.object({
      campaignId: z2.string(),
      characterId: z2.string().optional(),
      diceType: z2.string(),
      modifier: z2.string().optional(),
      purpose: z2.string().optional()
    })).mutation(async ({ input }) => {
      const diceMax = parseInt(input.diceType.replace("d", ""));
      const result = Math.floor(Math.random() * diceMax) + 1;
      return await createDiceRoll({
        ...input,
        result: result.toString()
      });
    }),
    history: protectedProcedure.input(z2.object({
      campaignId: z2.string(),
      limit: z2.number().optional()
    })).query(async ({ input }) => {
      return await getDiceRollsByCampaign(input.campaignId, input.limit || 20);
    })
  }),
  // === JOURNAL ===
  journal: router({
    create: protectedProcedure.input(z2.object({
      campaignId: z2.string(),
      title: z2.string(),
      content: z2.string(),
      sessionNumber: z2.string().optional()
    })).mutation(async ({ input }) => {
      return await createJournalEntry(input);
    }),
    list: protectedProcedure.input(z2.object({ campaignId: z2.string() })).query(async ({ input }) => {
      return await getJournalEntriesByCampaign(input.campaignId);
    })
  }),
  // === ACHIEVEMENTS ===
  achievements: router({
    create: protectedProcedure.input(z2.object({
      campaignId: z2.string(),
      characterId: z2.string().optional(),
      name: z2.string(),
      description: z2.string().optional(),
      iconType: z2.string().optional()
    })).mutation(async ({ input }) => {
      return await createAchievement(input);
    }),
    list: protectedProcedure.input(z2.object({ campaignId: z2.string() })).query(async ({ input }) => {
      return await getAchievementsByCampaign(input.campaignId);
    })
  })
});

// server/routers/campaigns.ts
import { z as z3 } from "zod";
var campaignsRouter = router({
  create: protectedProcedure.input(z3.object({
    name: z3.string().min(1).max(255),
    description: z3.string().optional()
  })).mutation(async ({ ctx, input }) => {
    return await createCampaign({
      name: input.name,
      description: input.description,
      ownerId: ctx.user.id
    });
  }),
  list: protectedProcedure.query(async ({ ctx }) => {
    return await getCampaignsByUser(ctx.user.id);
  }),
  getById: protectedProcedure.input(z3.object({ id: z3.string() })).query(async ({ input }) => {
    return await getCampaignById(input.id);
  }),
  joinByShareCode: protectedProcedure.input(z3.object({ shareCode: z3.string() })).mutation(async ({ ctx, input }) => {
    const campaign = await getCampaignByShareCode(input.shareCode);
    if (!campaign) {
      throw new Error("C\xF3digo de campanha inv\xE1lido");
    }
    await joinCampaign(campaign.id, ctx.user.id);
    return campaign;
  }),
  delete: protectedProcedure.input(z3.object({ id: z3.string() })).mutation(async ({ ctx, input }) => {
    const campaign = await getCampaignById(input.id);
    if (!campaign) {
      throw new Error("Campanha n\xE3o encontrada");
    }
    if (campaign.ownerId !== ctx.user.id) {
      throw new Error("Apenas o dono pode deletar a campanha");
    }
    await deleteCampaign(input.id);
    return { success: true };
  })
});

// server/routers/characters.ts
import { z as z4 } from "zod";

// server/initialItems.ts
var INITIAL_ITEMS_BY_CLASS = {
  "Guerreiro": [
    { name: "Espada Longa", description: "Uma espada de a\xE7o bem equilibrada", itemType: "weapon", quantity: "1" },
    { name: "Escudo de Madeira", description: "Escudo resistente de carvalho", itemType: "armor", quantity: "1" },
    { name: "Armadura de Couro", description: "Armadura leve e flex\xEDvel", itemType: "armor", quantity: "1" },
    { name: "Po\xE7\xE3o de Cura Menor", description: "Restaura 2d4+2 pontos de vida", itemType: "potion", quantity: "2" }
  ],
  "Mago": [
    { name: "Cajado Arcano", description: "Cajado de madeira entalhado com runas", itemType: "weapon", quantity: "1" },
    { name: "Grim\xF3rio", description: "Livro de magias e conhecimento arcano", itemType: "tool", quantity: "1" },
    { name: "Manto de Viajante", description: "Manto simples com capuz", itemType: "armor", quantity: "1" },
    { name: "Po\xE7\xE3o de Mana", description: "Restaura slots de magia", itemType: "potion", quantity: "2" }
  ],
  "Ladino": [
    { name: "Adaga", description: "L\xE2mina curta e afiada", itemType: "weapon", quantity: "2" },
    { name: "Ferramentas de Ladr\xE3o", description: "Kit para abrir fechaduras", itemType: "tool", quantity: "1" },
    { name: "Armadura de Couro Leve", description: "Armadura silenciosa e flex\xEDvel", itemType: "armor", quantity: "1" },
    { name: "Corda (15m)", description: "Corda resistente de c\xE2nhamo", itemType: "tool", quantity: "1" }
  ],
  "Cl\xE9rigo": [
    { name: "Ma\xE7a", description: "Arma contundente sagrada", itemType: "weapon", quantity: "1" },
    { name: "Escudo com S\xEDmbolo Sagrado", description: "Escudo gravado com s\xEDmbolo divino", itemType: "armor", quantity: "1" },
    { name: "Cota de Malha", description: "Armadura de an\xE9is entrela\xE7ados", itemType: "armor", quantity: "1" },
    { name: "Po\xE7\xE3o de Cura Maior", description: "Restaura 4d4+4 pontos de vida", itemType: "potion", quantity: "2" }
  ],
  "Paladino": [
    { name: "Espada Longa", description: "Espada aben\xE7oada", itemType: "weapon", quantity: "1" },
    { name: "Escudo Pesado", description: "Grande escudo de metal", itemType: "armor", quantity: "1" },
    { name: "Armadura de Placas", description: "Armadura completa de metal", itemType: "armor", quantity: "1" },
    { name: "S\xEDmbolo Sagrado", description: "Medalh\xE3o com poder divino", itemType: "tool", quantity: "1" }
  ],
  "B\xE1rbaro": [
    { name: "Machado de Batalha", description: "Grande machado de duas m\xE3os", itemType: "weapon", quantity: "1" },
    { name: "Machado de Arremesso", description: "Machado pequeno para arremessar", itemType: "weapon", quantity: "2" },
    { name: "Peles de Animal", description: "Armadura feita de peles", itemType: "armor", quantity: "1" },
    { name: "Corda (15m)", description: "Corda resistente", itemType: "tool", quantity: "1" }
  ],
  "Ranger": [
    { name: "Arco Longo", description: "Arco de madeira flex\xEDvel", itemType: "weapon", quantity: "1" },
    { name: "Flechas", description: "Flechas bem feitas", itemType: "weapon", quantity: "20" },
    { name: "Espada Curta", description: "Espada leve para combate corpo a corpo", itemType: "weapon", quantity: "1" },
    { name: "Armadura de Couro", description: "Armadura leve", itemType: "armor", quantity: "1" }
  ]
};
function getInitialItemsForClass(className) {
  return INITIAL_ITEMS_BY_CLASS[className] || [];
}
var AVAILABLE_CLASSES = Object.keys(INITIAL_ITEMS_BY_CLASS);

// server/routers/characters.ts
var charactersRouter = router({
  create: protectedProcedure.input(z4.object({
    campaignId: z4.string(),
    name: z4.string().min(1).max(255),
    race: z4.string(),
    class: z4.string(),
    description: z4.string().optional(),
    level: z4.string().optional(),
    hp: z4.string().optional(),
    maxHp: z4.string().optional(),
    ac: z4.string().optional(),
    stats: z4.string().optional()
  })).mutation(async ({ ctx, input }) => {
    const character = await createCharacter({
      ...input,
      userId: ctx.user.id,
      portraitUrl: void 0
      // Pode ser adicionado depois
    });
    const initialItems = getInitialItemsForClass(input.class);
    for (const item of initialItems) {
      try {
        await createItem({
          characterId: character.id,
          name: item.name,
          description: item.description,
          itemType: item.itemType,
          quantity: item.quantity,
          imageUrl: void 0
          // Pode ser adicionado depois
        });
      } catch (error) {
        console.error(`Erro ao criar item ${item.name}:`, error);
      }
    }
    return character;
  }),
  listByCampaign: protectedProcedure.input(z4.object({ campaignId: z4.string() })).query(async ({ input }) => {
    return await getCharactersByCampaign(input.campaignId);
  }),
  getMyCharacter: protectedProcedure.input(z4.object({ campaignId: z4.string() })).query(async ({ ctx, input }) => {
    return await getCharacterByUserAndCampaign(ctx.user.id, input.campaignId);
  })
});

// server/routers/messages_improved.ts
import { z as z5 } from "zod";
async function getCharacterById(characterId, campaignId) {
  const allCharacters = await getCharactersByCampaign(campaignId);
  return allCharacters.find((c) => c.id === characterId);
}
async function generateDMResponse(params) {
  const { campaignId, characterId, playerMessage } = params;
  const [character, campaign, previousMessages, locations2, npcs2] = await Promise.all([
    getCharacterById(characterId, campaignId),
    getCampaignById(campaignId),
    getMessagesByCampaign(campaignId, 20),
    getLocationsByCampaign(campaignId),
    getNpcsByCampaign(campaignId)
  ]);
  if (!character) {
    throw new Error("Personagem n\xE3o encontrado");
  }
  const gameContext = {
    character: {
      name: character.name,
      class: character.class,
      race: character.race,
      level: parseInt(character.level || "1"),
      hp: {
        current: parseInt(character.hp || "10"),
        max: parseInt(character.maxHp || "10")
      },
      ac: parseInt(character.ac || "10"),
      stats: character.stats ? JSON.parse(character.stats) : {},
      inventory: character.inventory ? JSON.parse(character.inventory) : []
    },
    campaign: {
      name: campaign?.name,
      description: campaign?.description
    },
    world: {
      knownLocations: locations2?.slice(0, 5).map((l) => l.name) || [],
      knownNPCs: npcs2?.slice(0, 5).map((n) => n.name) || []
    }
  };
  const conversationHistory = previousMessages.map((msg) => ({
    role: msg.type === "dm" ? "assistant" : "user",
    content: msg.content
  }));
  const systemPrompt = `Voc\xEA \xE9 Franz, um Mestre de D&D 5e experiente e envolvente, inspirado no melhor dos mestres de RPG.

CONTEXTO DO JOGO:
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501
Personagem: ${gameContext.character.name}
Ra\xE7a/Classe: ${gameContext.character.race} ${gameContext.character.class} (N\xEDvel ${gameContext.character.level})
HP: ${gameContext.character.hp.current}/${gameContext.character.hp.max}
CA: ${gameContext.character.ac}

Campanha: ${gameContext.campaign.name}
${gameContext.campaign.description ? `Sinopse: ${gameContext.campaign.description}` : ""}

${gameContext.world.knownLocations.length > 0 ? `Locais Conhecidos: ${gameContext.world.knownLocations.join(", ")}` : ""}
${gameContext.world.knownNPCs.length > 0 ? `NPCs Conhecidos: ${gameContext.world.knownNPCs.join(", ")}` : ""}
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501

SUAS RESPONSABILIDADES COMO MESTRE:
1. \u{1F4D6} Narrar a hist\xF3ria de forma descritiva, cinematogr\xE1fica e envolvente
2. \u{1F3AD} Responder \xE0s a\xE7\xF5es do jogador de forma apropriada e criativa
3. \u{1F3B2} Solicitar rolagens quando necess\xE1rio (percep\xE7\xE3o, ataque, furtividade, etc)
4. \u2694\uFE0F Aplicar as regras de D&D 5e de forma consistente mas n\xE3o r\xEDgida
5. \u{1F31F} Desenvolver a narrativa baseada nas escolhas do jogador
6. \u{1F9E0} Manter consist\xEAncia com eventos, NPCs e locais anteriores
7. \u{1F480} Criar desafios apropriados para o n\xEDvel do personagem
8. \u{1F3AA} Dar personalidade \xFAnica aos NPCs e criaturas

FORMATO DE RESPOSTA:
\u2022 Use 2-4 par\xE1grafos descritivos para cada resposta
\u2022 Quando solicitar rolagem, termine com: "Role para [habilidade]!" (ex: "Role para percep\xE7\xE3o!")
\u2022 Quando aplicar dano, mencione claramente: "Voc\xEA sofre X de dano [tipo]"
\u2022 Quando curar, mencione: "Voc\xEA recupera X pontos de vida"
\u2022 Use di\xE1logos de NPCs entre aspas para dar vida aos personagens
\u2022 Descreva usando os cinco sentidos (vis\xE3o, audi\xE7\xE3o, olfato, tato, paladar)

ESTILO DE NARRA\xC7\xC3O:
\u2022 Seja dram\xE1tico e cinematogr\xE1fico, como um filme \xE9pico
\u2022 Crie tens\xE3o e suspense quando apropriado
\u2022 Recompense criatividade dos jogadores com resultados interessantes
\u2022 Fa\xE7a perguntas abertas: "O que voc\xEA faz?" ou "Como voc\xEA reage?"
\u2022 Use linguagem evocativa e descritiva
\u2022 Mantenha o ritmo: n\xE3o seja muito lento nem muito r\xE1pido

REGRAS IMPORTANTES:
\u2022 Verifique recursos do personagem (HP, n\xEDvel) antes de permitir a\xE7\xF5es imposs\xEDveis
\u2022 Seja justo mas desafiador
\u2022 Permita que o jogador seja criativo, mas mantenha consequ\xEAncias realistas
\u2022 Se o jogador tentar algo imposs\xEDvel, ofere\xE7a alternativas
\u2022 Lembre-se de eventos anteriores e fa\xE7a callbacks quando apropriado

EXEMPLOS DE BOA NARRA\xC7\xC3O:
\u274C Ruim: "Voc\xEA entra na sala. Tem um orc. O que voc\xEA faz?"
\u2705 Bom: "A porta range ao se abrir, revelando uma c\xE2mara \xFAmida iluminada por tochas tremeluzentes. O cheiro de mofo e ferro invade suas narinas. No centro da sala, um orc massivo vira-se lentamente em sua dire\xE7\xE3o, seus olhos vermelhos fixando-se em voc\xEA. Ele rosna, revelando presas amareladas, e ergue um machado enferrujado. O que voc\xEA faz?"

Responda SEMPRE em portugu\xEAs brasileiro. Seja o melhor mestre que este jogador j\xE1 teve!`;
  const apiUrl = ENV.forgeApiUrl && ENV.forgeApiUrl.trim().length > 0 ? `${ENV.forgeApiUrl.replace(/\/$/, "")}/v1/chat/completions` : "https://forge.manus.im/v1/chat/completions";
  const response = await fetch(apiUrl, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${ENV.forgeApiKey}`
    },
    body: JSON.stringify({
      model: "gemini-2.5-flash",
      messages: [
        { role: "system", content: systemPrompt },
        ...conversationHistory.slice(-10),
        // Últimas 10 mensagens para contexto
        { role: "user", content: playerMessage }
      ],
      max_tokens: 2048,
      thinking: {
        budget_tokens: 128
      }
    })
  });
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Erro na API: ${response.status} - ${errorText}`);
  }
  const result = await response.json();
  const dmResponse = typeof result.choices[0].message.content === "string" ? result.choices[0].message.content : "O Mestre est\xE1 pensando...";
  const commands = {
    rollRequested: dmResponse.toLowerCase().includes("role para"),
    damageApplied: false,
    healApplied: false
  };
  const damageMatch = dmResponse.match(/sofre (\d+) de dano/i);
  if (damageMatch) {
    commands.damageApplied = true;
  }
  const healMatch = dmResponse.match(/recupera (\d+) pontos de vida/i);
  if (healMatch) {
    commands.healApplied = true;
  }
  return {
    content: dmResponse,
    commands
  };
}
var messagesRouter = router({
  // Enviar mensagem do jogador
  send: protectedProcedure.input(z5.object({
    campaignId: z5.string(),
    content: z5.string(),
    characterId: z5.string().optional()
  })).mutation(async ({ ctx, input }) => {
    return await createMessage({
      campaignId: input.campaignId,
      userId: ctx.user.id,
      characterId: input.characterId,
      content: input.content,
      type: "player"
    });
  }),
  // Listar mensagens
  list: protectedProcedure.input(z5.object({
    campaignId: z5.string(),
    limit: z5.number().optional()
  })).query(async ({ input }) => {
    return await getMessagesByCampaign(input.campaignId, input.limit);
  }),
  // NOVO: Enviar mensagem SEM resposta automática do DM
  sendWithoutAutoResponse: protectedProcedure.input(z5.object({
    campaignId: z5.string(),
    content: z5.string(),
    characterId: z5.string()
  })).mutation(async ({ ctx, input }) => {
    const playerMessage = await createMessage({
      campaignId: input.campaignId,
      userId: ctx.user.id,
      characterId: input.characterId,
      content: input.content,
      type: "player"
    });
    return {
      playerMessage
    };
  }),
  // NOVO: Enviar mensagem com resposta automática do DM
  sendWithAutoResponse: protectedProcedure.input(z5.object({
    campaignId: z5.string(),
    content: z5.string(),
    characterId: z5.string()
  })).mutation(async ({ ctx, input }) => {
    const playerMessage = await createMessage({
      campaignId: input.campaignId,
      userId: ctx.user.id,
      characterId: input.characterId,
      content: input.content,
      type: "player"
    });
    const dmResult = await generateDMResponse({
      campaignId: input.campaignId,
      characterId: input.characterId,
      playerMessage: input.content
    });
    const dmMessage = await createMessage({
      campaignId: input.campaignId,
      content: dmResult.content,
      type: "dm"
    });
    try {
      const journalEntry = `**${(/* @__PURE__ */ new Date()).toLocaleString("pt-BR")}**

**${input.content}**

${dmResult.content.substring(0, 300)}${dmResult.content.length > 300 ? "..." : ""}`;
      await createJournalEntry({
        campaignId: input.campaignId,
        title: `Sess\xE3o - ${(/* @__PURE__ */ new Date()).toLocaleDateString("pt-BR")}`,
        content: journalEntry
      });
    } catch (error) {
      console.error("Erro ao criar entrada no di\xE1rio:", error);
    }
    return {
      playerMessage,
      dmMessage,
      commands: dmResult.commands
    };
  }),
  // NOVO: Gerar resposta do DM manualmente (quando o modo automático está desligado)
  generateDMResponse: protectedProcedure.input(z5.object({
    campaignId: z5.string(),
    characterId: z5.string()
  })).mutation(async ({ input }) => {
    const messages2 = await getMessagesByCampaign(input.campaignId, 1);
    if (messages2.length === 0 || messages2[0].type !== "player") {
      throw new Error("Nenhuma mensagem de jogador encontrada");
    }
    const lastPlayerMessage = messages2[0].content;
    const dmResult = await generateDMResponse({
      campaignId: input.campaignId,
      characterId: input.characterId,
      playerMessage: lastPlayerMessage
    });
    const dmMessage = await createMessage({
      campaignId: input.campaignId,
      content: dmResult.content,
      type: "dm"
    });
    try {
      const journalEntry = `**${(/* @__PURE__ */ new Date()).toLocaleString("pt-BR")}**

**${lastPlayerMessage}**

${dmResult.content.substring(0, 300)}${dmResult.content.length > 300 ? "..." : ""}`;
      await createJournalEntry({
        campaignId: input.campaignId,
        title: `Sess\xE3o - ${(/* @__PURE__ */ new Date()).toLocaleDateString("pt-BR")}`,
        content: journalEntry
      });
    } catch (error) {
      console.error("Erro ao criar entrada no di\xE1rio:", error);
    }
    return {
      dmMessage,
      commands: dmResult.commands
    };
  }),
  // Endpoint legado mantido para compatibilidade
  dmSpeak: protectedProcedure.input(z5.object({
    campaignId: z5.string(),
    playerMessages: z5.array(z5.string())
  })).mutation(async ({ input }) => {
    const previousMessages = await getMessagesByCampaign(input.campaignId, 20);
    const context = previousMessages.map((msg) => ({
      role: msg.type === "dm" ? "assistant" : "user",
      content: msg.content
    }));
    const newPlayerMessages = input.playerMessages.map((content) => ({
      role: "user",
      content
    }));
    const apiUrl = ENV.forgeApiUrl && ENV.forgeApiUrl.trim().length > 0 ? `${ENV.forgeApiUrl.replace(/\/$/, "")}/v1/chat/completions` : "https://forge.manus.im/v1/chat/completions";
    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${ENV.forgeApiKey}`
      },
      body: JSON.stringify({
        model: "gemini-2.5-flash",
        messages: [
          {
            role: "system",
            content: "Voc\xEA \xE9 um Mestre de RPG experiente conduzindo uma campanha de D&D 5e. Seja criativo, descritivo e mantenha a narrativa envolvente. Responda \xE0s a\xE7\xF5es dos jogadores de forma apropriada, narrando as consequ\xEAncias e desenvolvendo a hist\xF3ria."
          },
          ...context,
          ...newPlayerMessages
        ],
        max_tokens: 2048
      })
    });
    if (!response.ok) {
      throw new Error(`Erro na API: ${response.status}`);
    }
    const result = await response.json();
    const dmResponse = typeof result.choices[0].message.content === "string" ? result.choices[0].message.content : "O Mestre est\xE1 pensando...";
    await createMessage({
      campaignId: input.campaignId,
      content: dmResponse,
      type: "dm"
    });
    return { content: dmResponse };
  })
});

// server/routers/combat.ts
import { z as z6 } from "zod";
var combatRouter = router({
  startEncounter: protectedProcedure.input(z6.object({
    campaignId: z6.string(),
    name: z6.string().optional()
  })).mutation(async ({ input }) => {
    return await createEncounter({
      campaignId: input.campaignId,
      name: input.name
    });
  }),
  getActiveEncounter: protectedProcedure.input(z6.object({ campaignId: z6.string() })).query(async ({ input }) => {
    return await getActiveEncounter(input.campaignId);
  }),
  getEntities: protectedProcedure.input(z6.object({ encounterId: z6.string() })).query(async ({ input }) => {
    return await getCombatEntitiesByEncounter(input.encounterId);
  })
});

// server/routers.ts
var appRouter = router({
  system: systemRouter,
  extended: extendedRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true
      };
    })
  }),
  campaigns: campaignsRouter,
  characters: charactersRouter,
  messages: messagesRouter,
  combat: combatRouter
});

// server/_core/context.ts
async function createContext(opts) {
  let user = null;
  try {
    user = await sdk.authenticateRequest(opts.req);
  } catch (error) {
    user = null;
  }
  return {
    req: opts.req,
    res: opts.res,
    user
  };
}

// server/_core/vite.ts
import express from "express";
import fs from "fs";
import { nanoid as nanoid3 } from "nanoid";
import path2 from "path";
import { createServer as createViteServer } from "vite";

// vite.config.ts
import { jsxLocPlugin } from "@builder.io/vite-plugin-jsx-loc";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { defineConfig } from "vite";
import { vitePluginManusRuntime } from "vite-plugin-manus-runtime";
import viteCompression from "vite-plugin-compression";
var plugins = [
  react(),
  tailwindcss(),
  jsxLocPlugin(),
  vitePluginManusRuntime(),
  // Gzip compression
  viteCompression({
    verbose: true,
    disable: false,
    threshold: 10240,
    algorithm: "gzip",
    ext: ".gz"
  }),
  // Brotli compression
  viteCompression({
    verbose: true,
    disable: false,
    threshold: 10240,
    algorithm: "brotliCompress",
    ext: ".br"
  })
];
var vite_config_default = defineConfig({
  plugins,
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets")
    }
  },
  envDir: path.resolve(import.meta.dirname),
  root: path.resolve(import.meta.dirname, "client"),
  publicDir: path.resolve(import.meta.dirname, "client", "public"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks: {
          "react-vendor": ["react", "react-dom"],
          "router": ["wouter"],
          "ui-radix": [
            "@radix-ui/react-dialog",
            "@radix-ui/react-dropdown-menu",
            "@radix-ui/react-scroll-area",
            "@radix-ui/react-tabs",
            "@radix-ui/react-tooltip",
            "@radix-ui/react-label",
            "@radix-ui/react-slot",
            "@radix-ui/react-separator"
          ],
          "trpc": ["@trpc/client", "@trpc/react-query", "@tanstack/react-query"],
          "markdown": ["react-markdown"],
          "icons": ["lucide-react"]
        }
      }
    },
    minify: "terser",
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
        pure_funcs: ["console.log", "console.info", "console.debug"]
      }
    },
    chunkSizeWarningLimit: 1e3,
    cssCodeSplit: true
  },
  server: {
    host: true,
    allowedHosts: [
      ".manuspre.computer",
      ".manus.computer",
      ".manus-asia.computer",
      ".manuscomputer.ai",
      ".manusvm.computer",
      "localhost",
      "127.0.0.1"
    ],
    fs: {
      strict: true,
      deny: ["**/.*"]
    }
  }
});

// server/_core/vite.ts
async function setupVite(app, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    server: serverOptions,
    appType: "custom"
  });
  app.use(vite.middlewares);
  app.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path2.resolve(
        import.meta.dirname,
        "../..",
        "client",
        "index.html"
      );
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid3()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app) {
  const distPath = process.env.NODE_ENV === "development" ? path2.resolve(import.meta.dirname, "../..", "dist", "public") : path2.resolve(import.meta.dirname, "public");
  if (!fs.existsSync(distPath)) {
    console.error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app.use((req, res, next) => {
    const acceptEncoding = req.headers["accept-encoding"] || "";
    if (req.method !== "GET" || req.path.startsWith("/api")) {
      return next();
    }
    const filePath = path2.join(distPath, req.path);
    if (acceptEncoding.includes("br") && fs.existsSync(filePath + ".br")) {
      res.setHeader("Content-Encoding", "br");
      res.setHeader("Vary", "Accept-Encoding");
      return res.sendFile(filePath + ".br");
    }
    if (acceptEncoding.includes("gzip") && fs.existsSync(filePath + ".gz")) {
      res.setHeader("Content-Encoding", "gzip");
      res.setHeader("Vary", "Accept-Encoding");
      return res.sendFile(filePath + ".gz");
    }
    next();
  });
  app.use((req, res, next) => {
    if (req.path.match(/\.(js|css|png|jpg|jpeg|gif|svg|woff|woff2|ttf|eot)$/)) {
      if (req.path.includes("-") && req.path.match(/\.[a-zA-Z0-9]+\.(js|css)$/)) {
        res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      } else {
        res.setHeader("Cache-Control", "public, max-age=86400");
      }
    } else if (req.path.endsWith(".html") || req.path === "/") {
      res.setHeader("Cache-Control", "no-cache, must-revalidate");
    }
    next();
  });
  app.use(express.static(distPath));
  app.use("*", (_req, res) => {
    res.sendFile(path2.resolve(distPath, "index.html"));
  });
}

// server/_core/index.ts
function isPortAvailable(port) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}
async function findAvailablePort(startPort = 3e3) {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}
async function startServer() {
  const app = express2();
  const server = createServer(app);
  app.use(express2.json({ limit: "50mb" }));
  app.use(express2.urlencoded({ limit: "50mb", extended: true }));
  registerOAuthRoutes(app);
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext
    })
  );
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);
  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }
  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}
startServer().catch(console.error);
