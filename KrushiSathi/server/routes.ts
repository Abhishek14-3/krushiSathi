import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { generateToken, hashPassword, comparePassword, authenticateToken, type AuthRequest } from "./auth";
import { insertUserSchema, insertProductSchema, insertEquipmentSchema, insertBookingSchema, insertLaborProfileSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication Routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const validatedData = insertUserSchema.parse(req.body);
      
      if (!validatedData.password) {
        return res.status(400).json({ message: "Password is required" });
      }
      
      const existingUser = await storage.getUserByPhone(validatedData.phone);
      if (existingUser) {
        return res.status(400).json({ message: "Phone number already registered" });
      }

      const passwordHash = await hashPassword(validatedData.password);
      const user = await storage.createUser({
        name: validatedData.name,
        phone: validatedData.phone,
        role: validatedData.role,
        passwordHash,
      });

      const token = generateToken(user);
      const { passwordHash: _, ...userWithoutPassword } = user;
      
      res.json({ user: userWithoutPassword, token });
    } catch (error: any) {
      console.error("Registration error:", error);
      res.status(400).json({ message: error.message || "Registration failed" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { phone, password } = req.body;

      if (!phone || !password) {
        return res.status(400).json({ message: "Phone and password are required" });
      }

      const user = await storage.getUserByPhone(phone);
      if (!user) {
        return res.status(401).json({ message: "Invalid phone number or password" });
      }

      const isValidPassword = await comparePassword(password, user.passwordHash);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid phone number or password" });
      }

      const token = generateToken(user);
      const { passwordHash: _, ...userWithoutPassword } = user;
      
      res.json({ user: userWithoutPassword, token });
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Login failed" });
    }
  });

  app.get("/api/auth/me", authenticateToken, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: "Authentication required" });
      }

      const user = await storage.getUser(req.user.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const { passwordHash: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get user" });
    }
  });

  // Product Routes
  app.get("/api/products", async (req, res) => {
    try {
      const products = await storage.getAllProducts();
      res.json(products);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get products" });
    }
  });

  app.get("/api/products/:id", async (req, res) => {
    try {
      const product = await storage.getProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get product" });
    }
  });

  app.post("/api/products", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const validatedData = insertProductSchema.parse(req.body);
      const product = await storage.createProduct(validatedData);
      res.status(201).json(product);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to create product" });
    }
  });

  // Equipment Routes
  app.get("/api/equipment", async (req, res) => {
    try {
      const equipment = await storage.getAllEquipment();
      res.json(equipment);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get equipment" });
    }
  });

  app.get("/api/equipment/:id", async (req, res) => {
    try {
      const equipment = await storage.getEquipment(req.params.id);
      if (!equipment) {
        return res.status(404).json({ message: "Equipment not found" });
      }
      res.json(equipment);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get equipment" });
    }
  });

  app.get("/api/seller/equipment", authenticateToken, async (req: AuthRequest, res) => {
    try {
      if (!req.user || req.user.role !== "SELLER") {
        return res.status(403).json({ message: "Only sellers can access this endpoint" });
      }
      const equipment = await storage.getEquipmentBySeller(req.user.id);
      res.json(equipment);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get equipment" });
    }
  });

  app.post("/api/equipment", authenticateToken, async (req: AuthRequest, res) => {
    try {
      if (!req.user || req.user.role !== "SELLER") {
        return res.status(403).json({ message: "Only sellers can add equipment" });
      }
      const validatedData = insertEquipmentSchema.parse(req.body);
      const equipment = await storage.createEquipment({
        ...validatedData,
        sellerId: req.user.id,
      });
      res.status(201).json(equipment);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to create equipment" });
    }
  });

  app.patch("/api/equipment/:id", authenticateToken, async (req: AuthRequest, res) => {
    try {
      if (!req.user || req.user.role !== "SELLER") {
        return res.status(403).json({ message: "Only sellers can update equipment" });
      }

      const equipment = await storage.getEquipment(req.params.id);
      if (!equipment) {
        return res.status(404).json({ message: "Equipment not found" });
      }

      if (equipment.sellerId !== req.user.id) {
        return res.status(403).json({ message: "You can only update your own equipment" });
      }

      const updated = await storage.updateEquipment(req.params.id, req.body);
      res.json(updated);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to update equipment" });
    }
  });

  app.delete("/api/equipment/:id", authenticateToken, async (req: AuthRequest, res) => {
    try {
      if (!req.user || req.user.role !== "SELLER") {
        return res.status(403).json({ message: "Only sellers can delete equipment" });
      }

      const equipment = await storage.getEquipment(req.params.id);
      if (!equipment) {
        return res.status(404).json({ message: "Equipment not found" });
      }

      if (equipment.sellerId !== req.user.id) {
        return res.status(403).json({ message: "You can only delete your own equipment" });
      }

      await storage.deleteEquipment(req.params.id);
      res.status(204).send();
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to delete equipment" });
    }
  });

  // Booking Routes
  app.get("/api/bookings", authenticateToken, async (req: AuthRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: "Authentication required" });
      }

      let bookings;
      if (req.user.role === "FARMER") {
        bookings = await storage.getBookingsByFarmer(req.user.id);
      } else if (req.user.role === "SELLER") {
        bookings = await storage.getBookingsBySeller(req.user.id);
      } else {
        bookings = [];
      }

      res.json(bookings);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get bookings" });
    }
  });

  app.get("/api/seller/bookings", authenticateToken, async (req: AuthRequest, res) => {
    try {
      if (!req.user || req.user.role !== "SELLER") {
        return res.status(403).json({ message: "Only sellers can access this endpoint" });
      }
      const bookings = await storage.getBookingsBySeller(req.user.id);
      res.json(bookings);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get bookings" });
    }
  });

  app.post("/api/bookings", authenticateToken, async (req: AuthRequest, res) => {
    try {
      if (!req.user || req.user.role !== "FARMER") {
        return res.status(403).json({ message: "Only farmers can create bookings" });
      }

      const validatedData = insertBookingSchema.parse(req.body);
      const booking = await storage.createBooking({
        ...validatedData,
        farmerId: req.user.id,
      });
      res.status(201).json(booking);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to create booking" });
    }
  });

  app.patch("/api/bookings/:id/status", authenticateToken, async (req: AuthRequest, res) => {
    try {
      if (!req.user || req.user.role !== "SELLER") {
        return res.status(403).json({ message: "Only sellers can update booking status" });
      }

      const { status } = req.body;
      if (!["APPROVED", "REJECTED"].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }

      const booking = await storage.getBooking(req.params.id);
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }

      const equipment = await storage.getEquipment(booking.equipmentId);
      if (!equipment || equipment.sellerId !== req.user.id) {
        return res.status(403).json({ message: "You can only update bookings for your own equipment" });
      }

      const updated = await storage.updateBookingStatus(req.params.id, status);
      res.json(updated);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to update booking status" });
    }
  });

  // Labor Profile Routes
  app.get("/api/labor", async (req, res) => {
    try {
      const profiles = await storage.getAllLaborProfiles();
      res.json(profiles);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get labor profiles" });
    }
  });

  app.get("/api/labor/profile", authenticateToken, async (req: AuthRequest, res) => {
    try {
      if (!req.user || req.user.role !== "LABORER") {
        return res.status(403).json({ message: "Only laborers can access this endpoint" });
      }

      const profile = await storage.getLaborProfile(req.user.id);
      if (!profile) {
        return res.status(404).json({ message: "Profile not found" });
      }

      res.json(profile);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get profile" });
    }
  });

  app.post("/api/labor/profile", authenticateToken, async (req: AuthRequest, res) => {
    try {
      if (!req.user || req.user.role !== "LABORER") {
        return res.status(403).json({ message: "Only laborers can create profiles" });
      }

      const existingProfile = await storage.getLaborProfile(req.user.id);
      if (existingProfile) {
        return res.status(400).json({ message: "Profile already exists. Use PATCH to update." });
      }

      const validatedData = insertLaborProfileSchema.parse(req.body);
      const profile = await storage.createLaborProfile({
        ...validatedData,
        userId: req.user.id,
      });
      res.status(201).json(profile);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to create profile" });
    }
  });

  app.patch("/api/labor/profile", authenticateToken, async (req: AuthRequest, res) => {
    try {
      if (!req.user || req.user.role !== "LABORER") {
        return res.status(403).json({ message: "Only laborers can update profiles" });
      }

      const profile = await storage.getLaborProfile(req.user.id);
      if (!profile) {
        return res.status(404).json({ message: "Profile not found. Use POST to create." });
      }

      const updated = await storage.updateLaborProfile(req.user.id, req.body);
      res.json(updated);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to update profile" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
