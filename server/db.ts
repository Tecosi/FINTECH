import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, processus, Processus, InsertProcessus, logigrammes, Logigramme, InsertLogigramme } from "../drizzle/schema";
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
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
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
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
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

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Processus functions
export async function getAllProcessus(): Promise<Processus[]> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get processus: database not available");
    return [];
  }

  return await db.select().from(processus);
}

export async function getProcessusById(id: string): Promise<any | undefined> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get processus: database not available");
    return undefined;
  }

  const result = await db.select().from(processus).where(eq(processus.id, id)).limit(1);
  if (result.length === 0) return undefined;
  
  const proc = result[0];
  // Parse JSON strings to arrays/objects
  return {
    ...proc,
    entrees: JSON.parse(proc.entrees),
    sorties: JSON.parse(proc.sorties),
    etapes: JSON.parse(proc.etapes),
    indicateurs: JSON.parse(proc.indicateurs),
    documents: JSON.parse(proc.documents),
    problemes: JSON.parse(proc.problemes),
    solutions: JSON.parse(proc.solutions),
  };
}

export async function upsertProcessus(proc: InsertProcessus): Promise<void> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert processus: database not available");
    return;
  }

  await db.insert(processus).values(proc).onDuplicateKeyUpdate({
    set: {
      code: proc.code,
      nom: proc.nom,
      categorie: proc.categorie,
      responsable: proc.responsable,
      objectif: proc.objectif,
      description: proc.description,
      entrees: proc.entrees,
      sorties: proc.sorties,
      etapes: proc.etapes,
      indicateurs: proc.indicateurs,
      documents: proc.documents,
      problemes: proc.problemes,
      solutions: proc.solutions,
      logigramme: proc.logigramme,
      updatedAt: new Date(),
    },
  });
}

// Logigrammes functions
export async function getLogigrammesByProcessusId(processusId: string): Promise<Logigramme[]> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get logigrammes: database not available");
    return [];
  }

  return await db.select().from(logigrammes).where(eq(logigrammes.processusId, processusId));
}

export async function upsertLogigramme(log: InsertLogigramme): Promise<number> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert logigramme: database not available");
    return 0;
  }

  const result = await db.insert(logigrammes).values(log);
  return result[0].insertId;
}

export async function updateLogigramme(id: number, code: string, nom: string): Promise<void> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot update logigramme: database not available");
    return;
  }

  await db.update(logigrammes)
    .set({ code, nom, updatedAt: new Date() })
    .where(eq(logigrammes.id, id));
}
