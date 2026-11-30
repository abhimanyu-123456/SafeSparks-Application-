import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import LiveLocationMap from "@/components/LiveLocationMap";
import { sendEmergencySMS } from "@/utils/sms";
import { getContacts } from "@/utils/emergencyContacts";
import { saveLocation } from "@/utils/locationHistory";

export default function EmergencyMode() {
  const navigate = useNavigate();

  const [batteryLevel, setBatteryLevel] = useState(100);
  const [emergencyMode, setEmergencyMode] = useState(false);
  const [statusText, setStatusText] = useState("Normal Mode");

  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [accuracy, setAccuracy] = useState<number | null>(null);

  // 🚫 Prevent SMS spam
  const smsSentRef = useRef(false);
  const watchIdRef = useRef<number | null>(null);
  const intervalRef = useRef<number | null>(null);

  /* --------------------------------------------------
     1️⃣ BATTERY LISTENER (AUTO EMERGENCY)
  -------------------------------------------------- */
  useEffect(() => {
    async function initBattery() {
      if (!("getBattery" in navigator)) return;

      const battery: any = await (navigator as any).getBattery();

      const update = () => {
        const level = Math.round(battery.level * 100);
        setBatteryLevel(level);

        if (level <= 20 && !emergencyMode) {
          activateEmergencyMode("auto");
        }
      };

      update();
      battery.addEventListener("levelchange", update);
    }

    initBattery();
  }, [emergencyMode]);

  /* --------------------------------------------------
     2️⃣ SEND LOCATION TO BACKEND (OPTIONAL)
  -------------------------------------------------- */
  function sendLocation(lat: number, lng: number, acc?: number | null) {
    fetch("http://localhost:5000/api/emergency/activate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        latitude: lat,
        longitude: lng,
        accuracy: acc,
        mapsLink: `https://www.google.com/maps?q=${lat},${lng}`,
      }),
    }).catch(() => {});
  }

  /* --------------------------------------------------
     3️⃣ ACTIVATE EMERGENCY MODE
  -------------------------------------------------- */
  async function activateEmergencyMode(type: "manual" | "auto") {
    if (emergencyMode) return;

    const contacts = getContacts();
    if (contacts.length === 0) {
      alert("⚠️ Please add emergency contacts first");
      navigate("/contacts");
      return;
    }

    setEmergencyMode(true);
    setStatusText("🚨 EMERGENCY MODE ACTIVE");

    watchIdRef.current = navigator.geolocation.watchPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const acc = pos.coords.accuracy;

        setLatitude(lat);
        setLongitude(lng);
        setAccuracy(acc);

        // ✅ SAVE LOCATION HISTORY
        saveLocation({
          lat,
          lng,
          accuracy: acc,
          timestamp: Date.now(),
        });

        // ✅ BACKEND
        sendLocation(lat, lng, acc);

        // 📲 SEND SMS (ONCE)
        if (!smsSentRef.current) {
          smsSentRef.current = true;

          for (const c of contacts) {
            await sendEmergencySMS(c.phone, lat, lng);
          }
        }

        // 🔁 AUTO OPEN LIVE MAP (MANUAL ONLY)
        if (type === "manual") {
          navigate(`/live-map?lat=${lat}&lng=${lng}`);
        }
      },
      () => alert("Please enable GPS"),
      { enableHighAccuracy: true }
    );

    // 🔁 BACKUP LOCATION EVERY 2 MIN
    intervalRef.current = window.setInterval(() => {
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          sendLocation(
            pos.coords.latitude,
            pos.coords.longitude,
            pos.coords.accuracy
          ),
        () => {},
        { enableHighAccuracy: true }
      );
    }, 120000);
  }

  /* --------------------------------------------------
     4️⃣ DEACTIVATE
  -------------------------------------------------- */
  function deactivateEmergencyMode() {
    setEmergencyMode(false);
    setStatusText("Normal Mode");
    smsSentRef.current = false;

    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }

  /* --------------------------------------------------
     5️⃣ UI
  -------------------------------------------------- */
  return (
    <div className="space-y-6 text-center">
      <h1 className="text-2xl font-bold text-red-600">Emergency Mode</h1>

      <div
        className="mx-auto"
        style={{
          width: 18,
          height: 18,
          borderRadius: "50%",
          backgroundColor: emergencyMode ? "red" : "green",
        }}
      />

      <p className="font-semibold">{statusText}</p>
      <p className="text-sm text-gray-600">Battery: {batteryLevel}%</p>

      {emergencyMode && latitude && longitude && (
        <>
          <LiveLocationMap
            latitude={latitude}
            longitude={longitude}
            accuracy={accuracy}
          />

          <a
            href={`https://www.google.com/maps?q=${latitude},${longitude}`}
            target="_blank"
            className="block text-blue-600 underline font-semibold"
          >
            📍 Open in Google Maps
          </a>
        </>
      )}

      {!emergencyMode ? (
        <button
          onClick={() => activateEmergencyMode("manual")}
          className="px-6 py-4 bg-red-600 text-white rounded-xl font-bold text-lg"
        >
          🚨 SOS / Activate Emergency
        </button>
      ) : (
        <button
          onClick={deactivateEmergencyMode}
          className="px-6 py-3 bg-gray-700 text-white rounded-lg"
        >
          Deactivate Emergency
        </button>
      )}

      <button
        onClick={() => navigate("/contacts")}
        className="w-full bg-blue-600 text-white py-3 rounded-lg"
      >
        👥 Emergency Contacts
      </button>
    </div>
  );
}
