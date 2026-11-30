import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function useBatteryManager() {
  const [batteryLevel, setBatteryLevel] = useState<number | null>(null);
  const [isCharging, setIsCharging] = useState<boolean | null>(null);
  const [backupMode, setBackupMode] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  // 🔥 Extra states
  const [temperature, setTemperature] = useState(32); // simulated
  const [mode, setMode] = useState<"Normal" | "Power Saving">("Normal");

  useEffect(() => {
    let batteryRef: any = null;

    async function initBattery() {
      if (!("getBattery" in navigator)) {
        console.warn("Battery API not supported.");
        return;
      }

      const battery: any = await (navigator as any).getBattery();
      batteryRef = battery;

      const updateBattery = () => {
        const level = Math.round(battery.level * 100);

        if (!isPaused) {
          setBatteryLevel(level);
          setIsCharging(battery.charging);
        }

        // 🔋 Backup mode
        setBackupMode(level <= 1);

        // ⚠ Battery alerts
        if (!battery.charging) {
          if (level === 20) toast.warning("🟡 Battery 20%");
          if (level === 10) toast.error("🔴 Battery 10%");
          if (level === 5) toast.error("❗ Critical Battery 5%");
        }

        // 🔥 Simulated temperature
        if (battery.charging) {
          setTemperature((prev) => Math.min(prev + 0.5, 45));
        } else {
          setTemperature((prev) => Math.max(prev - 0.3, 28));
        }

        if (temperature > 43) {
          toast.error("🔥 Battery temperature too high!");
        }
      };

      updateBattery();
      battery.addEventListener("levelchange", updateBattery);
      battery.addEventListener("chargingchange", updateBattery);
    }

    initBattery();

    return () => {
      if (batteryRef) {
        batteryRef.removeEventListener("levelchange", () => {});
        batteryRef.removeEventListener("chargingchange", () => {});
      }
    };
  }, [isPaused, temperature]);

  /* --------------------------------------------------
     ⏸ MANUAL TOGGLE PAUSE (FIXED)
  -------------------------------------------------- */
  function togglePause() {
    setIsPaused((prev) => !prev);
    toast(isPaused ? "▶ Monitoring Resumed" : "⏸ Monitoring Paused");
  }

  /* --------------------------------------------------
     ⏱ AUTO PAUSE (10 MIN)
  -------------------------------------------------- */
  function pauseLocationUpdates() {
    setIsPaused(true);
    toast("⏸ Location updates paused for 10 minutes");

    setTimeout(() => {
      setIsPaused(false);
      toast("▶ Location updates resumed");
    }, 10 * 60 * 1000);
  }

  /* --------------------------------------------------
     ⚡ POWER SAVING
  -------------------------------------------------- */
  function togglePowerSaving() {
    if (mode === "Normal") {
      setMode("Power Saving");
      toast("⚡ Power Saving Enabled");
    } else {
      setMode("Normal");
      toast("🔋 Power Saving Disabled");
    }
  }

  /* --------------------------------------------------
     ✅ RETURN EVERYTHING (NO RED LINES)
  -------------------------------------------------- */
  return {
    batteryLevel,
    isCharging,
    backupMode,
    isPaused,
    temperature,
    mode,
    togglePause,
    pauseLocationUpdates,
    togglePowerSaving,
  };
}
