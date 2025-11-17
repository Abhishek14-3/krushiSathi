import {
  users,
  products,
  equipment,
  bookings,
  laborProfiles,
  type User,
  type InsertUser,
  type Product,
  type InsertProduct,
  type Equipment,
  type InsertEquipment,
  type Booking,
  type InsertBooking,
  type LaborProfile,
  type InsertLaborProfile,
  type EquipmentWithSeller,
  type BookingWithDetails,
  type LaborProfileWithUser,
} from "@shared/schema";
import { db } from "./db";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByPhone(phone: string): Promise<User | undefined>;
  createUser(user: InsertUser & { passwordHash: string }): Promise<User>;

  // Product operations
  getAllProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;

  // Equipment operations
  getAllEquipment(): Promise<EquipmentWithSeller[]>;
  getEquipment(id: string): Promise<Equipment | undefined>;
  getEquipmentBySeller(sellerId: string): Promise<Equipment[]>;
  createEquipment(equipment: InsertEquipment & { sellerId: string }): Promise<Equipment>;
  updateEquipment(id: string, equipment: Partial<InsertEquipment>): Promise<Equipment>;
  deleteEquipment(id: string): Promise<void>;

  // Booking operations
  getAllBookings(): Promise<BookingWithDetails[]>;
  getBooking(id: string): Promise<Booking | undefined>;
  getBookingsByFarmer(farmerId: string): Promise<BookingWithDetails[]>;
  getBookingsBySeller(sellerId: string): Promise<BookingWithDetails[]>;
  createBooking(booking: InsertBooking & { farmerId: string }): Promise<Booking>;
  updateBookingStatus(id: string, status: "PENDING" | "APPROVED" | "REJECTED"): Promise<Booking>;

  // Labor profile operations
  getAllLaborProfiles(): Promise<LaborProfileWithUser[]>;
  getLaborProfile(userId: string): Promise<LaborProfile | undefined>;
  createLaborProfile(profile: InsertLaborProfile & { userId: string }): Promise<LaborProfile>;
  updateLaborProfile(userId: string, profile: Partial<InsertLaborProfile>): Promise<LaborProfile>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByPhone(phone: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.phone, phone));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser & { passwordHash: string }): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  // Product operations
  async getAllProducts(): Promise<Product[]> {
    return await db.select().from(products);
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product || undefined;
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const [newProduct] = await db.insert(products).values(product).returning();
    return newProduct;
  }

  // Equipment operations
  async getAllEquipment(): Promise<EquipmentWithSeller[]> {
    const result = await db
      .select()
      .from(equipment)
      .leftJoin(users, eq(equipment.sellerId, users.id));

    return result.map((row) => ({
      ...row.equipment,
      seller: row.users!,
    }));
  }

  async getEquipment(id: string): Promise<Equipment | undefined> {
    const [eq] = await db.select().from(equipment).where(eq(equipment.id, id));
    return eq || undefined;
  }

  async getEquipmentBySeller(sellerId: string): Promise<Equipment[]> {
    return await db.select().from(equipment).where(eq(equipment.sellerId, sellerId));
  }

  async createEquipment(equipmentData: InsertEquipment & { sellerId: string }): Promise<Equipment> {
    const [newEquipment] = await db.insert(equipment).values(equipmentData).returning();
    return newEquipment;
  }

  async updateEquipment(id: string, equipmentData: Partial<InsertEquipment>): Promise<Equipment> {
    const [updated] = await db
      .update(equipment)
      .set(equipmentData)
      .where(eq(equipment.id, id))
      .returning();
    return updated;
  }

  async deleteEquipment(id: string): Promise<void> {
    await db.delete(equipment).where(eq(equipment.id, id));
  }

  // Booking operations
  async getAllBookings(): Promise<BookingWithDetails[]> {
    const result = await db
      .select()
      .from(bookings)
      .leftJoin(equipment, eq(bookings.equipmentId, equipment.id))
      .leftJoin(users, eq(bookings.farmerId, users.id));

    return result.map((row) => ({
      ...row.bookings,
      equipment: row.equipment!,
      farmer: row.users!,
    }));
  }

  async getBooking(id: string): Promise<Booking | undefined> {
    const [booking] = await db.select().from(bookings).where(eq(bookings.id, id));
    return booking || undefined;
  }

  async getBookingsByFarmer(farmerId: string): Promise<BookingWithDetails[]> {
    const result = await db
      .select()
      .from(bookings)
      .leftJoin(equipment, eq(bookings.equipmentId, equipment.id))
      .leftJoin(users, eq(bookings.farmerId, users.id))
      .where(eq(bookings.farmerId, farmerId));

    return result.map((row) => ({
      ...row.bookings,
      equipment: row.equipment!,
      farmer: row.users!,
    }));
  }

  async getBookingsBySeller(sellerId: string): Promise<BookingWithDetails[]> {
    const result = await db
      .select()
      .from(bookings)
      .leftJoin(equipment, eq(bookings.equipmentId, equipment.id))
      .leftJoin(users, eq(bookings.farmerId, users.id))
      .where(eq(equipment.sellerId, sellerId));

    return result.map((row) => ({
      ...row.bookings,
      equipment: row.equipment!,
      farmer: row.users!,
    }));
  }

  async createBooking(bookingData: InsertBooking & { farmerId: string }): Promise<Booking> {
    const [booking] = await db.insert(bookings).values(bookingData).returning();
    return booking;
  }

  async updateBookingStatus(id: string, status: "PENDING" | "APPROVED" | "REJECTED"): Promise<Booking> {
    const [updated] = await db
      .update(bookings)
      .set({ status })
      .where(eq(bookings.id, id))
      .returning();
    return updated;
  }

  // Labor profile operations
  async getAllLaborProfiles(): Promise<LaborProfileWithUser[]> {
    const result = await db
      .select()
      .from(laborProfiles)
      .leftJoin(users, eq(laborProfiles.userId, users.id));

    return result.map((row) => ({
      ...row.labor_profiles,
      user: row.users!,
    }));
  }

  async getLaborProfile(userId: string): Promise<LaborProfile | undefined> {
    const [profile] = await db.select().from(laborProfiles).where(eq(laborProfiles.userId, userId));
    return profile || undefined;
  }

  async createLaborProfile(profileData: InsertLaborProfile & { userId: string }): Promise<LaborProfile> {
    const [profile] = await db.insert(laborProfiles).values(profileData).returning();
    return profile;
  }

  async updateLaborProfile(userId: string, profileData: Partial<InsertLaborProfile>): Promise<LaborProfile> {
    const [updated] = await db
      .update(laborProfiles)
      .set(profileData)
      .where(eq(laborProfiles.userId, userId))
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
