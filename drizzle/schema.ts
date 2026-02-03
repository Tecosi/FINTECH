import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Table pour stocker les processus FINTECH
 */
export const processus = mysqlTable("processus", {
  id: varchar("id", { length: 64 }).primaryKey(),
  code: varchar("code", { length: 64 }).notNull(),
  nom: varchar("nom", { length: 255 }).notNull(),
  categorie: mysqlEnum("categorie", ["metier", "support", "pilotage"]).notNull(),
  responsable: varchar("responsable", { length: 255 }).notNull(),
  objectif: text("objectif").notNull(),
  description: text("description").notNull(),
  entrees: text("entrees").notNull(), // JSON string
  sorties: text("sorties").notNull(), // JSON string
  etapes: text("etapes").notNull(), // JSON string
  indicateurs: text("indicateurs").notNull(), // JSON string
  documents: text("documents").notNull(), // JSON string
  problemes: text("problemes").notNull(), // JSON string
  solutions: text("solutions").notNull(), // JSON string
  logigramme: text("logigramme"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Processus = typeof processus.$inferSelect;
export type InsertProcessus = typeof processus.$inferInsert;

/**
 * Table pour stocker les logigrammes (format Mermaid)
 */
export const logigrammes = mysqlTable("logigrammes", {
  id: int("id").autoincrement().primaryKey(),
  processusId: varchar("processusId", { length: 64 }).notNull(),
  nom: varchar("nom", { length: 255 }).notNull(),
  code: text("code").notNull(), // Code Mermaid
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Logigramme = typeof logigrammes.$inferSelect;
export type InsertLogigramme = typeof logigrammes.$inferInsert;