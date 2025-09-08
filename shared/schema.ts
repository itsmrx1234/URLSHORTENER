import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const urls = pgTable("urls", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  originalUrl: text("original_url").notNull(),
  shortCode: varchar("short_code", { length: 50 }).notNull().unique(),
  validityMinutes: integer("validity_minutes").notNull().default(30),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  isActive: integer("is_active").default(1).notNull(), // 1 for active, 0 for inactive
});

export const clickAnalytics = pgTable("click_analytics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  urlId: varchar("url_id").notNull().references(() => urls.id, { onDelete: "cascade" }),
  clickedAt: timestamp("clicked_at").defaultNow().notNull(),
  source: text("source"), // referrer or source
  userAgent: text("user_agent"),
  ipAddress: text("ip_address"),
  location: jsonb("location"), // { country, city, region }
});

export const insertUrlSchema = createInsertSchema(urls).omit({
  id: true,
  createdAt: true,
  expiresAt: true,
});

export const insertClickAnalyticsSchema = createInsertSchema(clickAnalytics).omit({
  id: true,
  clickedAt: true,
});

// Enhanced schemas for API validation
export const createUrlSchema = z.object({
  originalUrl: z.string().url("Please enter a valid URL"),
  shortCode: z.string().optional(),
  validityMinutes: z.number().min(1).max(10080).default(30),
});

export const clickTrackingSchema = z.object({
  urlId: z.string(),
  source: z.string().optional(),
  userAgent: z.string().optional(),
  ipAddress: z.string().optional(),
  location: z.object({
    country: z.string().optional(),
    city: z.string().optional(),
    region: z.string().optional(),
  }).optional(),
});

export type InsertUrl = z.infer<typeof insertUrlSchema>;
export type Url = typeof urls.$inferSelect;
export type InsertClickAnalytics = z.infer<typeof insertClickAnalyticsSchema>;
export type ClickAnalytics = typeof clickAnalytics.$inferSelect;
export type CreateUrlInput = z.infer<typeof createUrlSchema>;
export type ClickTrackingInput = z.infer<typeof clickTrackingSchema>;
