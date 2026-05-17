// scripts/seedDatabase.js - Database Seeding Script
// Run with: npm run seed

import dotenv from "dotenv";
import connectDB from "../config/database.js";
import Alumni from "../models/Alumni.js";

// Load environment variables
dotenv.config();



/**
 * Seed the database with sample data
 */
const seedDatabase = async () => {
  try {
    console.log("🌱 Starting database seeding...");

    // Connect to database
    await connectDB();

    // Clear existing data (optional - comment out if you want to keep existing data)
    const deleteResult = await Alumni.deleteMany({});
    console.log(`🗑️  Deleted ${deleteResult.deletedCount} existing records`);

    // Insert sample data
    const insertedAlumni = await Alumni.insertMany(sampleAlumni);
    console.log(`✅ Successfully seeded ${insertedAlumni.length} alumni records`);

    // Display summary
    const totalCount = await Alumni.countDocuments();
    console.log(`📊 Total alumni in database: ${totalCount}`);

    console.log("✨ Database seeding completed successfully!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  }
};

// Run the seed function
seedDatabase();

