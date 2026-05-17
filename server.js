// server.js - Backend for AlumniMatrix

import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import connectDB from "./config/database.js";
import Alumni from "./models/Alumni.js";
import authRoutes from "./routes/auth.js";
import { protect } from "./middleware/auth.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load environment variables
dotenv.config();

// ================================
// 🔧 App Setup
// ================================
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: "10mb" }));
app.use(bodyParser.urlencoded({ extended: true, limit: "10mb" }));
app.use(express.static(__dirname));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// ================================
// 🏠 Root Route
// ================================
app.get("/", (req, res) => {
  res.redirect("/index.html");
});

// ================================
// 🔐 Auth Routes (public)
// ================================
app.use("/api/auth", authRoutes);

// ================================
// 🌐 Alumni API Routes (protected)
// ================================
app.use("/api/alumni", protect);

/**
 * GET /api/alumni
 * Get all alumni with optional filtering and pagination
 */
app.get("/api/alumni", async (req, res) => {
  try {
    const { batch, dept, company, location, page = 1, limit = 100 } = req.query;
    
    // Build query
    const query = {};
    if (batch) query.batch = batch;
    if (dept) query.dept = { $regex: dept, $options: "i" };
    if (company) query.company = { $regex: company, $options: "i" };
    if (location) query.location = { $regex: location, $options: "i" };

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Execute query
    const alumniList = await Alumni.find(query)
      .sort({ createdAt: -1 }) // Sort by newest first
      .limit(parseInt(limit))
      .skip(skip);

    const total = await Alumni.countDocuments(query);

    res.json({
      success: true,
      count: alumniList.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      data: alumniList,
    });
  } catch (error) {
    console.error("Error fetching alumni:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch alumni data",
      message: error.message,
    });
  }
});

/**
 * GET /api/alumni/search
 * Search alumni by query string
 */
app.get("/api/alumni/search", async (req, res) => {
  try {
    const { q, batch, dept, company, location } = req.query;

    if (!q?.trim() && !batch && !dept && !company && !location) {
      return res.status(400).json({
        success: false,
        error: "Enter a keyword or at least one filter",
      });
    }

    let results;
    if (q?.trim()) {
      results = await Alumni.search(q.trim());
    } else {
      results = await Alumni.find({}).sort({ createdAt: -1 });
    }

    if (batch) results = results.filter((a) => String(a.batch) === String(batch));
    if (dept) {
      const d = dept.toLowerCase();
      results = results.filter((a) => a.dept?.toLowerCase().includes(d));
    }
    if (company) {
      const c = company.toLowerCase();
      results = results.filter((a) => a.company?.toLowerCase().includes(c));
    }
    if (location) {
      const l = location.toLowerCase();
      results = results.filter((a) => a.location?.toLowerCase().includes(l));
    }
    
    res.json({
      success: true,
      count: results.length,
      query: q || "",
      data: results,
    });
  } catch (error) {
    console.error("Error searching alumni:", error);
    res.status(500).json({
      success: false,
      error: "Failed to search alumni",
      message: error.message,
    });
  }
});

/**
 * GET /api/alumni/:id
 * Get a single alumni by ID
 */
app.get("/api/alumni/:id", async (req, res) => {
  try {
    const alumni = await Alumni.findById(req.params.id);

    if (!alumni) {
      return res.status(404).json({
        success: false,
        error: "Alumni not found",
      });
    }

    res.json({
      success: true,
      data: alumni,
    });
  } catch (error) {
    console.error("Error fetching alumni:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch alumni",
      message: error.message,
    });
  }
});

/**
 * POST /api/alumni
 * Create a new alumni record
 */
app.post("/api/alumni", async (req, res) => {
  try {
    // Validate required fields
    const { name, batch, email, profession, dept, company, location } = req.body;

    if (!name || !batch || !email || !profession || !dept || !company || !location) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields",
        required: ["name", "batch", "email", "profession", "dept", "company", "location"],
      });
    }

    // Check if email already exists
    const existingAlumni = await Alumni.findOne({ email: email.toLowerCase().trim() });
    if (existingAlumni) {
      return res.status(409).json({
        success: false,
        error: "Alumni with this email already exists",
      });
    }

    // Create new alumni (omit empty image string)
    const payload = { ...req.body, batch: String(req.body.batch) };
    if (!payload.image) delete payload.image;

    const newAlumni = new Alumni(payload);
    await newAlumni.save();

    res.status(201).json({
      success: true,
      message: "Alumni added successfully!",
      data: newAlumni,
    });
  } catch (error) {
    console.error("Error adding alumni:", error);
    
    // Handle validation errors
    if (error.name === "ValidationError") {
      const errors = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        error: "Validation error",
        messages: errors,
      });
    }

    // Handle duplicate key error (email)
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        error: "Alumni with this email already exists",
      });
    }

    res.status(500).json({
      success: false,
      error: "Failed to add alumni",
      message: error.message,
    });
  }
});

/**
 * PUT /api/alumni/:id
 * Update an existing alumni record
 */
app.put("/api/alumni/:id", async (req, res) => {
  try {
    const alumni = await Alumni.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true, // Return updated document
        runValidators: true, // Run schema validators
      }
    );

    if (!alumni) {
      return res.status(404).json({
        success: false,
        error: "Alumni not found",
      });
    }

    res.json({
      success: true,
      message: "Alumni updated successfully!",
      data: alumni,
    });
  } catch (error) {
    console.error("Error updating alumni:", error);
    
    if (error.name === "ValidationError") {
      const errors = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        error: "Validation error",
        messages: errors,
      });
    }

    res.status(500).json({
      success: false,
      error: "Failed to update alumni",
      message: error.message,
    });
  }
});

/**
 * DELETE /api/alumni/:id
 * Delete an alumni record
 */
app.delete("/api/alumni/:id", async (req, res) => {
  try {
    const alumni = await Alumni.findByIdAndDelete(req.params.id);

    if (!alumni) {
      return res.status(404).json({
        success: false,
        error: "Alumni not found",
      });
    }

    res.json({
      success: true,
      message: "Alumni deleted successfully",
      data: alumni,
    });
  } catch (error) {
    console.error("Error deleting alumni:", error);
    res.status(500).json({
      success: false,
      error: "Failed to delete alumni",
      message: error.message,
    });
  }
});

/**
 * GET /api/stats
 * Get statistics about alumni
 */
app.get("/api/stats", async (req, res) => {
  try {
    const totalAlumni = await Alumni.countDocuments();
    const companies = await Alumni.distinct("company");
    const locations = await Alumni.distinct("location");
    const departments = await Alumni.distinct("dept");
    const batches = await Alumni.distinct("batch");

    // Get recent additions (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const recentAdditions = await Alumni.countDocuments({
      createdAt: { $gte: thirtyDaysAgo },
    });

    res.json({
      success: true,
      data: {
        totalAlumni,
        recentAdditions,
        totalCompanies: companies.length,
        totalLocations: locations.length,
        totalDepartments: departments.length,
        totalBatches: batches.length,
      },
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch statistics",
      message: error.message,
    });
  }
});

// ================================
// 🚨 Error Handling Middleware
// ================================
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);

  if (err.type === "entity.too.large") {
    return res.status(413).json({
      success: false,
      error: "Photo is too large. Please use an image under 2 MB.",
    });
  }

  res.status(500).json({
    success: false,
    error: err.message?.includes("too large")
      ? "Photo is too large. Please use a smaller image."
      : "Internal server error",
    message: process.env.NODE_ENV === "development" ? err.message : "Something went wrong",
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: "Route not found",
    path: req.path,
  });
});

// ================================
// 🚀 Start Server
// ================================
const startServer = async () => {
  try {
    // Connect to database
    await connectDB();

    // Start server
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`📊 Environment: ${process.env.NODE_ENV || "development"}`);
      console.log(`🗄️  Database: ${process.env.MONGODB_URI || "mongodb://localhost:27017/alumniDB"}`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
};

// Start the server
startServer();

// Handle unhandled promise rejections
process.on("unhandledRejection", (err) => {
  console.error("Unhandled Promise Rejection:", err);
  // Close server & exit process
  process.exit(1);
});

export default app;
