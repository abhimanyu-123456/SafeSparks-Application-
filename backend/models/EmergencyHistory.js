import mongoose from "mongoose";

const LocationSchema = new mongoose.Schema({
  latitude: Number,
  longitude: Number,
  timestamp: Date,
});

const EmergencyHistorySchema = new mongoose.Schema(
  {
    userId: String,
    type: {
      type: String,
      enum: ["sos", "auto", "manual"],
      default: "sos",
    },
    status: {
      type: String,
      enum: ["active", "resolved"],
      default: "active",
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    endedAt: Date,
    locations: [LocationSchema],
  },
  { timestamps: true }
);

export default mongoose.model(
  "EmergencyHistory",
  EmergencyHistorySchema
);
