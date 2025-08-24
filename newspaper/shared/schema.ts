import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const newsArticles = pgTable("news_articles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  author: text("author").notNull(),
  title: text("title").notNull(),
  subtitle: text("subtitle").notNull(),
  body: text("body").notNull(),
  imageUrl: text("image_url"),
  imageName: text("image_name"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertNewsArticleSchema = createInsertSchema(newsArticles).pick({
  author: true,
  title: true,
  subtitle: true,
  body: true,
  imageUrl: true,
  imageName: true,
}).extend({
  author: z.string().min(1, "El autor es requerido"),
  title: z.string().min(1, "El titular es requerido"),
  subtitle: z.string().min(1, "La bajada es requerida"),
  body: z.string().min(100, "El cuerpo debe tener al menos 100 caracteres"),
  imageUrl: z.string().optional(),
  imageName: z.string().optional(),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type NewsArticle = typeof newsArticles.$inferSelect;
export type InsertNewsArticle = z.infer<typeof insertNewsArticleSchema>;
