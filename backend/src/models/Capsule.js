import mongoose from "mongoose";

const unlockRecordSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    unlockedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const capsuleSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Capsule title is required"],
      trim: true,
      maxlength: 100,
    },
    secretMessage: {
      type: String,
      required: [true, "Secret message is required"],
      trim: true,
      maxlength: 2000,
    },
    photoUrl: {
      type: String,
      trim: true,
      default: "",
    },
    category: {
      type: String,
      enum: ["memory", "secret", "wish", "note"],
      default: "memory",
    },
    // GeoJSON Point: coordinates MUST be [longitude, latitude] for MongoDB 2dsphere
    location: {
      type: {
        type: String,
        enum: ["Point"],
        required: true,
        default: "Point",
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
        validate: {
          validator: (coords) =>
            Array.isArray(coords) &&
            coords.length === 2 &&
            coords[0] >= -180 &&
            coords[0] <= 180 &&
            coords[1] >= -90 &&
            coords[1] <= 90,
          message: "Coordinates must be valid [longitude, latitude]",
        },
      },
    },
    locationLabel: {
      type: String,
      trim: true,
      default: "",
      maxlength: 120,
    },
    unlockAt: {
      type: Date,
      required: [true, "Unlock date/time is required"],
    },
    recipientEmail: {
      type: String,
      lowercase: true,
      trim: true,
      default: "",
    },
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    creatorName: {
      type: String,
      required: true,
    },
    unlockedBy: {
      type: [unlockRecordSchema],
      default: [],
    },
  },
  { timestamps: true }
);

// Crucial 2dsphere index for fast 50-meter geospatial queries in MongoDB Atlas
capsuleSchema.index({ location: "2dsphere" });

export const Capsule = mongoose.model("Capsule", capsuleSchema);
