import { db } from "./db";
import { products } from "@shared/schema";

async function seed() {
  console.log("Seeding database...");

  const sampleProducts = [
    {
      name: "Premium Wheat Seeds",
      description: "High-yield wheat seeds suitable for all soil types",
      price: 25000, // ₹250.00
      category: "SEEDS" as const,
      imageUrl: null,
    },
    {
      name: "Organic Rice Seeds",
      description: "Certified organic basmati rice seeds",
      price: 35000, // ₹350.00
      category: "SEEDS" as const,
      imageUrl: null,
    },
    {
      name: "NPK Fertilizer (50kg)",
      description: "Complete nutrient fertilizer for better crop growth",
      price: 120000, // ₹1200.00
      category: "FERTILIZER" as const,
      imageUrl: null,
    },
    {
      name: "Urea Fertilizer (25kg)",
      description: "High nitrogen content for leafy growth",
      price: 65000, // ₹650.00
      category: "FERTILIZER" as const,
      imageUrl: null,
    },
    {
      name: "Garden Spade",
      description: "Heavy-duty steel spade for digging",
      price: 45000, // ₹450.00
      category: "TOOLS" as const,
      imageUrl: null,
    },
    {
      name: "Pruning Shears",
      description: "Professional grade pruning shears",
      price: 28000, // ₹280.00
      category: "TOOLS" as const,
      imageUrl: null,
    },
  ];

  try {
    await db.insert(products).values(sampleProducts).onConflictDoNothing();
    console.log("✓ Sample products added successfully!");
  } catch (error) {
    console.log("Products may already exist, skipping...");
  }

  console.log("Seeding completed!");
  process.exit(0);
}

seed().catch((error) => {
  console.error("Seeding failed:", error);
  process.exit(1);
});
