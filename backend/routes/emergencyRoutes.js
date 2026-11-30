import express from "express";
import Emergency from "../models/Emergency.js";

const router = express.Router();

/**
 * ACTIVATE EMERGENCY
 */
router.post("/activate", async (req, res) => {
  try {
    const { latitude, longitude, accuracy } = req.body;

    if (
      typeof latitude !== "number" ||
      typeof longitude !== "number"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid coordinates",
      });
    }

    const mapsLink = `https://www.google.com/maps?q=${latitude},${longitude}`;

    const emergency = await Emergency.create({
      latitude,
      longitude,
      accuracy,
      mapsLink,
      active: true,
    });

    console.log("🚨 EMERGENCY LOCATION");
    console.log("Lat:", latitude);
    console.log("Lng:", longitude);
    console.log("Accuracy:", accuracy, "meters");
    console.log("📍 Google Maps:", mapsLink);

    res.json({
      success: true,
      message: "Emergency location saved",
      mapsLink,
      emergency,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false });
  }
});


/**
 * DEACTIVATE EMERGENCY
 */
router.post("/deactivate", async (req, res) => {
  try {
    await Emergency.updateMany({ active: true }, { active: false });
    console.log("🟢 Emergency stopped");
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET EMERGENCY STATUS
 */
router.get("/status", async (req, res) => {
  const active = await Emergency.findOne({ active: true });
  res.json({ active: !!active });
});

/**
 * GET EMERGENCY HISTORY
 */
router.get("/history", async (req, res) => {
  try {
    const history = await Emergency.find().sort({ createdAt: -1 });
    res.json(history);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
