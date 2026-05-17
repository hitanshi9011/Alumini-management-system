// models/Alumni.js - Alumni Data Model

import mongoose from "mongoose";

/**
 * Alumni Schema
 * Defines the structure and validation for alumni records
 */
const alumniSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    batch: {
      type: String,
      required: [true, "Batch year is required"],
      trim: true,
      validate: {
        validator: function (v) {
          // Validate batch year (should be a reasonable year)
          const year = parseInt(v);
          return year >= 1990 && year <= 2050;
        },
        message: "Batch year must be between 1990 and 2050",
      },
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
      unique: true,
      validate: {
        validator: function (v) {
          return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
        },
        message: "Please enter a valid email address",
      },
    },
    profession: {
      type: String,
      required: [true, "Profession is required"],
      trim: true,
      maxlength: [100, "Profession cannot exceed 100 characters"],
    },
    gender: {
      type: String,
      enum: ["Male", "Female", "Other", "Prefer not to say"],
      default: "Prefer not to say",
    },
    dob: {
      type: String,
      trim: true,
    },
    image: {
      type: String,
      default: "",
    },
    dept: {
      type: String,
      required: [true, "Department is required"],
      trim: true,
      maxlength: [100, "Department cannot exceed 100 characters"],
    },
    location: {
      type: String,
      required: [true, "Location is required"],
      trim: true,
      maxlength: [200, "Location cannot exceed 200 characters"],
    },
    company: {
      type: String,
      required: [true, "Company is required"],
      trim: true,
      maxlength: [100, "Company cannot exceed 100 characters"],
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt fields
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes for better query performance (email index comes from unique: true)
alumniSchema.index({ name: 1 });
alumniSchema.index({ batch: 1 }); // Index on batch for filtering
alumniSchema.index({ company: 1 }); // Index on company for searches
alumniSchema.index({ dept: 1 }); // Index on department

// Virtual for full profile URL (if needed)
alumniSchema.virtual("profileUrl").get(function () {
  return this.image ? `/uploads/${this.image}` : null;
});

// Instance method to get formatted data
alumniSchema.methods.toJSON = function () {
  const obj = this.toObject();
  // Remove sensitive data if any
  return obj;
};

// Static method to search alumni
alumniSchema.statics.search = function (query) {
  const searchRegex = new RegExp(query, "i");
  return this.find({
    $or: [
      { name: searchRegex },
      { email: searchRegex },
      { batch: searchRegex },
      { profession: searchRegex },
      { dept: searchRegex },
      { company: searchRegex },
      { location: searchRegex },
    ],
  });
};

// Pre-save middleware to trim string fields
alumniSchema.pre("save", function () {
  Object.keys(this.schema.paths).forEach((key) => {
    if (this.schema.paths[key].instance === "String" && this[key]) {
      this[key] = this[key].trim();
    }
  });
});

// Create and export the model
const Alumni = mongoose.model("Alumni", alumniSchema);

export default Alumni;

