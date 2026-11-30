import express from "express";
import EmergencyHistory from "../models/EmergencyHistory.js";

const router = express.Router();

/**
 * CREATE emergency history (called when SOS starts)
 */
router.post("/", async (req, res) => {
  try {
    const history = new EmergencyHistory(req.body);
    await history.save();
    res.status(201).json(history);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * GET emergency history by user
 */
router.get("/:userId", async (req, res) => {
  try {
    const history = await EmergencyHistory.find({
      userId: req.params.userId,
    }).sort({ createdAt: -1 });

    res.json(history);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
