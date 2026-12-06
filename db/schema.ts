// Intentionally empty by default.
// Add Drizzle tables here when the site actually needs a database.
// See examples/d1/db/schema.ts for an opt-in example.
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
export const documents = sqliteTable('documents', {id:text('id').primaryKey(),type:text('type').notNull(),body:text('body').notNull(),revision:integer('revision').notNull().default(1),updatedAt:text('updated_at').notNull()});
export const events = sqliteTable('events', {id:text('id').primaryKey(),orderId:text('order_id').notNull(),action:text('action').notNull(),actor:text('actor').notNull(),detail:text('detail').notNull(),createdAt:text('created_at').notNull()});
export const jobs = sqliteTable('jobs', {id:text('id').primaryKey(),orderId:text('order_id').notNull().unique(),status:text('status').notNull(),payload:text('payload').notNull(),result:text('result'),updatedAt:text('updated_at').notNull()});
export const reservations = sqliteTable('reservations', {sku:text('sku').primaryKey(),orderId:text('order_id').notNull()});
