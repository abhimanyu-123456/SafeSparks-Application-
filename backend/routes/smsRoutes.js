import express from "express";

const router = express.Router();

router.post("/send", async (req, res) => {
  try {
    const { phone, message } = req.body;

    if (!phone || !message) {
      return res.status(400).json({ error: "Phone and message required" });
    }

    console.log("📩 SMS Request Received");
    console.log("Phone:", phone);
    console.log("Message:", message);

    // For now we simulate SMS
    // Later we can integrate Twilio or real SMS API

    res.json({
      success: true,
      message: "SMS sent successfully (simulated)"
    });

  } catch (error) {
    console.error("SMS Error:", error);
    res.status(500).json({ error: "Failed to send SMS" });
  }
});

export default router;
