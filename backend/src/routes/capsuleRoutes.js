import express from "express";
import mongoose from "mongoose";
import { Capsule } from "../models/Capsule.js";
import { optionalAuth, requireAuth } from "../middleware/auth.js";
import {
  UNLOCK_RADIUS_METERS,
  parseCoordinates,
  serializeCapsuleForMap,
} from "../utils/geo.js";
import { validateCapsuleInput } from "../utils/validators.js";

const router = express.Router();

// GET /api/capsules/nearby?lat=...&lng=...&radius=50000
router.get("/nearby", optionalAuth, async (req, res) => {
  try {
    const coords = parseCoordinates(req.query.lat, req.query.lng);
    const radiusMeters = Math.min(
      Math.max(Number(req.query.radius) || 50000, 100),
      5000000
    );

    let capsules = [];
    if (coords) {
      capsules = await Capsule.aggregate([
        {
          $geoNear: {
            near: { type: "Point", coordinates: [coords.lng, coords.lat] },
            distanceField: "distanceMeters",
            maxDistance: radiusMeters,
            spherical: true,
          },
        },
        { $sort: { distanceMeters: 1 } },
        { $limit: 100 },
      ]);
    } else {
      capsules = await Capsule.find().sort({ createdAt: -1 }).limit(50).lean();
    }

    const result = capsules.map((capsule) =>
      serializeCapsuleForMap(capsule, req.user)
    );
    return res.json({ capsules: result, unlockRadiusMeters: UNLOCK_RADIUS_METERS });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to load nearby capsules.",
      error: error.message,
    });
  }
});

// GET /api/capsules/vault
router.get("/vault", requireAuth, async (req, res) => {
  try {
    const userId = req.user._id;

    const [createdDocs, unlockedDocs] = await Promise.all([
      Capsule.find({ creator: userId }).sort({ createdAt: -1 }).lean(),
      Capsule.find({ "unlockedBy.user": userId }).sort({ updatedAt: -1 }).lean(),
    ]);

    return res.json({
      created: createdDocs.map((doc) =>
        serializeCapsuleForMap(doc, req.user, { includeCreatorSecret: true })
      ),
      unlocked: unlockedDocs.map((doc) =>
        serializeCapsuleForMap(doc, req.user, { includeCreatorSecret: true })
      ),
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to load your vault.",
      error: error.message,
    });
  }
});

// POST /api/capsules
router.post("/", requireAuth, async (req, res) => {
  try {
    const {
      title,
      secretMessage,
      photoUrl,
      category,
      lat,
      lng,
      locationLabel,
      unlockAt,
      recipientEmail,
    } = req.body;

    if (!title || !secretMessage || !unlockAt) {
      return res.status(400).json({
        message: "Title, secret message, and unlock date/time are required.",
      });
    }

    const validation = validateCapsuleInput({
      title,
      secretMessage,
      photoUrl,
      unlockAt,
    });
    if (!validation.valid) {
      return res.status(400).json({ message: validation.errors[0] });
    }

    const coords = parseCoordinates(lat, lng);
    if (!coords) {
      return res.status(400).json({
        message: "Please pick a valid location on the map.",
      });
    }

    const unlockDate = new Date(unlockAt);
    if (Number.isNaN(unlockDate.getTime())) {
      return res.status(400).json({ message: "Invalid unlock date/time." });
    }

    const capsule = await Capsule.create({
      title: title.trim(),
      secretMessage: secretMessage.trim(),
      photoUrl: (photoUrl || "").trim(),
      category: ["memory", "secret", "wish", "note"].includes(category)
        ? category
        : "memory",
      location: {
        type: "Point",
        coordinates: [coords.lng, coords.lat],
      },
      locationLabel: (locationLabel || "").trim(),
      unlockAt: unlockDate,
      recipientEmail: (recipientEmail || "").trim().toLowerCase(),
      creator: req.user._id,
      creatorName: req.user.name,
    });

    const serialized = serializeCapsuleForMap(capsule.toObject(), req.user);
    req.app
      .get("io")
      ?.emit("capsule:created", serializeCapsuleForMap(capsule.toObject(), null));

    return res.status(201).json({
      message: "Time Capsule dropped on the map!",
      capsule: serialized,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Could not drop Time Capsule.",
      error: error.message,
    });
  }
});

// POST /api/capsules/seed-demo
// Helper endpoint so students can generate sample capsules near their map position for Viva demos
router.post("/seed-demo", requireAuth, async (req, res) => {
  try {
    const coords = parseCoordinates(req.body.lat, req.body.lng);
    if (!coords) {
      return res.status(400).json({ message: "Valid lat and lng are required." });
    }

    const now = Date.now();
    const demoCapsules = [
      {
        title: "Campus Quad Welcome Note",
        secretMessage:
          "Viva Demo Capsule! You unlocked this by being within 50m after the unlock time. Congratulations!",
        photoUrl:
          "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80",
        category: "memory",
        location: {
          type: "Point",
          coordinates: [coords.lng + 0.00018, coords.lat + 0.00015], // ~25m away
        },
        locationLabel: "Demo Zone (~25m away)",
        unlockAt: new Date(now - 60 * 1000), // Already time-ready
        creator: req.user._id,
        creatorName: req.user.name,
      },
      {
        title: "Graduation Time Capsule 2027",
        secretMessage:
          "Future memory locked until next year! Even if you stand here, the time lock keeps it sealed.",
        photoUrl: "",
        category: "wish",
        location: {
          type: "Point",
          coordinates: [coords.lng - 0.0012, coords.lat + 0.0009], // ~160m away
        },
        locationLabel: "Future Spot (~160m away)",
        unlockAt: new Date(now + 365 * 24 * 60 * 60 * 1000),
        creator: req.user._id,
        creatorName: req.user.name,
      },
    ];

    const created = await Capsule.insertMany(demoCapsules);
    const io = req.app.get("io");
    created.forEach((doc) => {
      io?.emit("capsule:created", serializeCapsuleForMap(doc.toObject(), null));
    });

    return res.status(201).json({
      message: "Created 2 demo capsules near your location!",
      capsules: created.map((doc) =>
        serializeCapsuleForMap(doc.toObject(), req.user)
      ),
    });
  } catch (error) {
    return res.status(500).json({
      message: "Could not seed demo capsules.",
      error: error.message,
    });
  }
});

// POST /api/capsules/:id/unlock
// Core GeoDrop verification: MongoDB 2dsphere $geoNear (<= 50m) + unlockAt check
router.post("/:id/unlock", requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid capsule ID." });
    }

    const coords = parseCoordinates(req.body.lat, req.body.lng);
    if (!coords) {
      return res.status(400).json({
        message: "Your current GPS coordinates (lat, lng) are required to unlock.",
      });
    }

    const capsuleObjectId = new mongoose.Types.ObjectId(id);

    // Step 1: Query MongoDB 2dsphere index within 50-meter radius
    const [withinRadius] = await Capsule.aggregate([
      {
        $geoNear: {
          near: { type: "Point", coordinates: [coords.lng, coords.lat] },
          distanceField: "distanceMeters",
          maxDistance: UNLOCK_RADIUS_METERS,
          spherical: true,
          query: { _id: capsuleObjectId },
        },
      },
      { $limit: 1 },
    ]);

    if (!withinRadius) {
      // Measure actual distance so user knows how far away they are
      const [nearestMatch] = await Capsule.aggregate([
        {
          $geoNear: {
            near: { type: "Point", coordinates: [coords.lng, coords.lat] },
            distanceField: "distanceMeters",
            spherical: true,
            query: { _id: capsuleObjectId },
          },
        },
        { $limit: 1 },
      ]);

      if (!nearestMatch) {
        return res.status(404).json({ message: "Time Capsule not found." });
      }

      const distance = Math.round(nearestMatch.distanceMeters);
      return res.status(403).json({
        unlocked: false,
        reason: "TOO_FAR",
        distanceMeters: distance,
        requiredRadiusMeters: UNLOCK_RADIUS_METERS,
        message: `You are ${distance}m away. Move within ${UNLOCK_RADIUS_METERS}m of this location to unlock!`,
      });
    }

    const distance = Math.round(withinRadius.distanceMeters);

    // Step 2: Check recipient access if capsule is targeted
    const userEmail = req.user.email.toLowerCase();
    const isCreator = withinRadius.creator.toString() === req.user._id.toString();
    if (
      withinRadius.recipientEmail &&
      withinRadius.recipientEmail.toLowerCase() !== userEmail &&
      !isCreator
    ) {
      return res.status(403).json({
        unlocked: false,
        reason: "WRONG_RECIPIENT",
        distanceMeters: distance,
        message: "This Time Capsule was sealed for a specific recipient email.",
      });
    }

    // Step 3: Check unlock date/time condition
    const now = new Date();
    const unlockDate = new Date(withinRadius.unlockAt);
    if (now < unlockDate) {
      return res.status(403).json({
        unlocked: false,
        reason: "TIME_LOCKED",
        distanceMeters: distance,
        unlockAt: withinRadius.unlockAt,
        message: `You're inside the 50m zone (${distance}m away), but this capsule unlocks on ${unlockDate.toLocaleString()}.`,
      });
    }

    // Step 4: Both checks passed! Record unlock in MongoDB if not already recorded
    const capsuleDoc = await Capsule.findById(capsuleObjectId);
    const alreadyUnlocked = capsuleDoc.unlockedBy.some(
      (entry) => entry.user.toString() === req.user._id.toString()
    );

    if (!alreadyUnlocked) {
      capsuleDoc.unlockedBy.push({
        user: req.user._id,
        unlockedAt: now,
      });
      await capsuleDoc.save();
    }

    const payload = capsuleDoc.toObject();
    payload.distanceMeters = distance;

    req.app.get("io")?.emit("capsule:unlocked", {
      id: capsuleDoc._id.toString(),
      unlockCount: capsuleDoc.unlockedBy.length,
    });

    return res.json({
      unlocked: true,
      distanceMeters: distance,
      message: "Time Capsule unlocked!",
      capsule: {
        ...serializeCapsuleForMap(payload, req.user),
        secretMessage: capsuleDoc.secretMessage,
        photoUrl: capsuleDoc.photoUrl,
        hasUnlocked: true,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to verify unlock conditions.",
      error: error.message,
    });
  }
});

// GET /api/capsules/stats
router.get("/stats", requireAuth, async (req, res) => {
  try {
    const userId = req.user._id;
    const now = new Date();
    const [createdCount, unlockedCount, readyCount] = await Promise.all([
      Capsule.countDocuments({ creator: userId }),
      Capsule.countDocuments({ "unlockedBy.user": userId }),
      Capsule.countDocuments({ unlockAt: { $lte: now } }),
    ]);

    return res.json({ createdCount, unlockedCount, readyCount });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to compute capsule statistics.",
      error: error.message,
    });
  }
});

// GET /api/capsules/:id
router.get("/:id", optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid capsule ID." });
    }

    const capsule = await Capsule.findById(id).lean();
    if (!capsule) {
      return res.status(404).json({ message: "Capsule not found." });
    }

    return res.json({
      capsule: serializeCapsuleForMap(capsule, req.user),
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch capsule details.",
      error: error.message,
    });
  }
});

// PATCH /api/capsules/:id (creator only)
router.patch("/:id", requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid capsule ID." });
    }

    const capsule = await Capsule.findById(id);
    if (!capsule) {
      return res.status(404).json({ message: "Capsule not found." });
    }

    if (capsule.creator.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: "Only the creator can edit this capsule." });
    }

    const nextTitle = req.body.title ?? capsule.title;
    const nextMessage = req.body.secretMessage ?? capsule.secretMessage;
    const nextPhoto = req.body.photoUrl ?? capsule.photoUrl;
    const nextUnlockAt = req.body.unlockAt ?? capsule.unlockAt;

    const validation = validateCapsuleInput({
      title: nextTitle,
      secretMessage: nextMessage,
      photoUrl: nextPhoto,
      unlockAt: nextUnlockAt,
    });
    if (!validation.valid) {
      return res.status(400).json({ message: validation.errors[0] });
    }

    capsule.title = nextTitle.trim();
    capsule.secretMessage = nextMessage.trim();
    capsule.photoUrl = (nextPhoto || "").trim();
    capsule.locationLabel = (
      req.body.locationLabel ?? capsule.locationLabel
    ).trim();
    capsule.unlockAt = new Date(nextUnlockAt);

    await capsule.save();
    req.app
      .get("io")
      ?.emit("capsule:updated", serializeCapsuleForMap(capsule.toObject(), null));

    return res.json({
      message: "Capsule updated successfully.",
      capsule: serializeCapsuleForMap(capsule.toObject(), req.user, {
        includeCreatorSecret: true,
      }),
    });
  } catch (error) {
    return res.status(500).json({
      message: "Could not update capsule.",
      error: error.message,
    });
  }
});

// DELETE /api/capsules/:id (creator only)
router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid capsule ID." });
    }

    const capsule = await Capsule.findById(id);
    if (!capsule) {
      return res.status(404).json({ message: "Capsule not found." });
    }

    if (capsule.creator.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: "Only the creator can delete this capsule." });
    }

    await capsule.deleteOne();
    req.app.get("io")?.emit("capsule:deleted", { id });

    return res.json({ message: "Capsule deleted from your vault." });
  } catch (error) {
    return res.status(500).json({
      message: "Could not delete capsule.",
      error: error.message,
    });
  }
});

export default router;
