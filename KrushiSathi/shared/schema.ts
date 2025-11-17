import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const userRoleEnum = pgEnum("user_role", ["FARMER", "SELLER", "LABORER"]);
export const bookingStatusEnum = pgEnum("booking_status", ["PENDING", "APPROVED", "REJECTED"]);
export const productCategoryEnum = pgEnum("product_category", ["SEEDS", "FERTILIZER", "TOOLS"]);

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  phone: varchar("phone", { length: 15 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: userRoleEnum("role").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Products table (marketplace items)
export const products = pgTable("products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description").notNull(),
  price: integer("price").notNull(), // in cents/paise
  imageUrl: text("image_url"),
  category: productCategoryEnum("category").notNull(),
});

// Equipment table (owned by sellers)
export const equipment = pgTable("equipment", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sellerId: varchar("seller_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  pricePerHour: integer("price_per_hour").notNull(), // in cents/paise
  imageUrl: text("image_url"),
  isAvailable: boolean("is_available").default(true).notNull(),
});

// Bookings table (rental requests)
export const bookings = pgTable("bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  equipmentId: varchar("equipment_id").notNull().references(() => equipment.id, { onDelete: "cascade" }),
  farmerId: varchar("farmer_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  status: bookingStatusEnum("status").default("PENDING").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Labor profiles table
export const laborProfiles = pgTable("labor_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }).unique(),
  skills: text("skills").array().notNull().default(sql`ARRAY[]::text[]`),
  dailyWage: integer("daily_wage").notNull(), // in cents/paise
  isAvailable: boolean("is_available").default(true).notNull(),
});

// Relations
export const usersRelations = relations(users, ({ many, one }) => ({
  equipment: many(equipment),
  bookings: many(bookings),
  laborProfile: one(laborProfiles, {
    fields: [users.id],
    references: [laborProfiles.userId],
  }),
}));

export const equipmentRelations = relations(equipment, ({ one, many }) => ({
  seller: one(users, {
    fields: [equipment.sellerId],
    references: [users.id],
  }),
  bookings: many(bookings),
}));

export const bookingsRelations = relations(bookings, ({ one }) => ({
  equipment: one(equipment, {
    fields: [bookings.equipmentId],
    references: [equipment.id],
  }),
  farmer: one(users, {
    fields: [bookings.farmerId],
    references: [users.id],
  }),
}));

export const laborProfilesRelations = relations(laborProfiles, ({ one }) => ({
  user: one(users, {
    fields: [laborProfiles.userId],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users, {
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  name: z.string().min(2, "Name must be at least 2 characters"),
}).omit({ id: true, createdAt: true, passwordHash: true }).extend({
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const insertProductSchema = createInsertSchema(products).omit({ id: true });

export const insertEquipmentSchema = createInsertSchema(equipment).omit({ id: true, sellerId: true });

export const insertBookingSchema = createInsertSchema(bookings, {
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
}).omit({ id: true, createdAt: true, farmerId: true, status: true });

export const insertLaborProfileSchema = createInsertSchema(laborProfiles, {
  skills: z.array(z.string()).min(1, "At least one skill is required"),
  dailyWage: z.number().min(1, "Daily wage must be greater than 0"),
}).omit({ id: true, userId: true });

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Product = typeof products.$inferSelect;
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Equipment = typeof equipment.$inferSelect;
export type InsertEquipment = z.infer<typeof insertEquipmentSchema>;
export type Booking = typeof bookings.$inferSelect;
export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type LaborProfile = typeof laborProfiles.$inferSelect;
export type InsertLaborProfile = z.infer<typeof insertLaborProfileSchema>;

// Extended types for API responses
export type EquipmentWithSeller = Equipment & { seller: User };
export type BookingWithDetails = Booking & { equipment: Equipment; farmer: User };
export type LaborProfileWithUser = LaborProfile & { user: User };
