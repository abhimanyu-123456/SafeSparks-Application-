import React from "react";
import useBatteryManager from "../hooks/useBatteryManager";

export default function BatteryStatus() {
  const {
    batteryLevel,
    isCharging,           // matches hook
    temperature,          // simulated value from hook
    mode,
    isPaused,
    pauseLocationUpdates, // matches hook
    togglePowerSaving,    // matches hook
  } = useBatteryManager();

  // safe fallback if batteryLevel is null
  const level = typeof batteryLevel === "number" ? batteryLevel : null;

  const batteryColor =
    level === null ? "#999" : level > 50 ? "#16a34a" : level > 20 ? "#f59e0b" : "#ef4444";

  return (
    <div style={{ padding: 24, maxWidth: 720, margin: "0 auto", fontFamily: "Inter, system-ui, sans-serif" }}>
      <h1 style={{ fontSize: 24, marginBottom: 12 }}>🔋 Battery Status</h1>

      <div
        style={{
          marginTop: 12,
          width: 160,
          height: 160,
          borderRadius: "50%",
          border: `10px solid ${batteryColor}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 32,
          fontWeight: 700,
          color: batteryColor,
        }}
      >
        {level !== null ? `${level}%` : "—"}
      </div>

      <div style={{ marginTop: 16, display: "grid", gap: 8 }}>
        <div>
          <strong>Health:</strong>{" "}
          {level === null
            ? "Unknown"
            : level > 70
            ? "Excellent"
            : level > 40
            ? "Good"
            : level > 20
            ? "Weak"
            : "Critical"}
        </div>

        <div>
          <strong>Charging:</strong> {isCharging ? "Yes ⚡" : isCharging === false ? "No" : "Unknown"}
        </div>

        <div>
          <strong>Temperature:</strong> {typeof temperature === "number" ? `${temperature.toFixed(1)}°C` : "—"}
        </div>

        <div>
          <strong>Mode:</strong> {mode ?? "—"}
        </div>

        <div>
          <strong>Monitoring Paused:</strong> {isPaused ? "Yes" : "No"}
        </div>
      </div>

      <div style={{ marginTop: 20, display: "flex", gap: 12 }}>
        <button
          onClick={() => pauseLocationUpdates()}
          style={{
            padding: "10px 16px",
            fontSize: 15,
            borderRadius: 8,
            border: "1px solid #e5e7eb",
            background: "#fff",
            cursor: "pointer",
          }}
        >
          {isPaused ? "Resume Monitoring" : "Pause Monitoring"}
        </button>

        <button
          onClick={() => togglePowerSaving()}
          style={{
            padding: "10px 16px",
            fontSize: 15,
            borderRadius: 8,
            border: "none",
            background: "#111827",
            color: "#fff",
            cursor: "pointer",
          }}
        >
          Toggle Power Saving
        </button>
      </div>
    </div>
  );
}
