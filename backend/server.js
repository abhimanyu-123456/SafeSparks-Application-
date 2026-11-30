import smsRoutes from "./routes/smsRoutes.js";
import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import emergencyRoutes from "./routes/emergencyRoutes.js";

const app = express();
const PORT = 5000;

// --------------------
// Middleware
// --------------------
app.use(cors());
app.use(express.json());

// --------------------
// MongoDB
// --------------------
connectDB();

// --------------------
// Test Route
// --------------------
app.get("/", (req, res) => {
  res.send("SafeSparks Backend Running");
});

// --------------------
// Emergency API
// --------------------
app.use("/api/emergency", emergencyRoutes);
app.use("/api/sms", smsRoutes);


// --------------------
// Server Start
// --------------------
app.listen(PORT, () => {
  console.log(`🚀 Backend running on http://localhost:${PORT}`);
});
