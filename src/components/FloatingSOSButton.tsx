
import { useEffect, useRef, useState } from "react";
import { AlertTriangle, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { registerPlugin } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';

// 🔌 REGISTER THE CUSTOM SMS PLUGIN
// @ts-ignore
const SmsSender = registerPlugin('SmsSender');

export default function FloatingSOSButton() {
  const [sosActive, setSosActive] = useState(false);
  const [loading, setLoading] = useState(false);

  const intervalRef = useRef<number | null>(null);
  const navigate = useNavigate();

  /* --------------------------------
     1️⃣ HELPER: CHECK PERMISSIONS
     (Critical for Real Phone)
  -------------------------------- */
  async function checkLocationPermission() {
    try {
      const status = await Geolocation.checkPermissions();

      if (status.location !== 'granted') {
          // This line makes the system popup appear
          const newStatus = await Geolocation.requestPermissions();
          if (newStatus.location !== 'granted') {
              alert("Location permission is required for SOS!");
              return false;
          }
      }
      return true;
    } catch (err) {
      console.error("Permission check failed:", err);
      // On some phones, this might fail if Google Play Services is missing, 
      // but we return false to handle it gracefully.
      return false;
    }
  }

  /* --------------------------------
     2️⃣ HELPER: GET CURRENT LOCATION
     (With timeout for slow GPS)
  -------------------------------- */
  const getCurrentLocation = async () => {
    try {
      // 1. Check permission first
      const hasPermission = await checkLocationPermission();
      if (!hasPermission) throw new Error("Location permission denied");
      
      // 2. Get Position (High Accuracy)
      const coordinates = await Geolocation.getCurrentPosition({ 
        enableHighAccuracy: true,
        timeout: 10000 // Wait max 10 seconds for GPS
      });

      return `Lat: ${coordinates.coords.latitude}, Lng: ${coordinates.coords.longitude}`;
    } catch (error) {
      console.error("Location error:", error);
      return "Location unavailable (GPS Error)";
    }
  };

  /* --------------------------------
     3️⃣ ACTIVATE SOS (REAL CONTACTS MODE)
  -------------------------------- */
  const activateSOS = async () => {
    if (loading) return; // Prevent double clicks
    setLoading(true);

    try {
        // --- STEP A: Get Location ---
        const locationString = await getCurrentLocation();

        // --- STEP B: Get Saved Contacts (WITH DEBUGGING) ---
        
        // 1️⃣ READ RAW DATA
        const rawData = localStorage.getItem('emergencyContacts');
        const savedContacts = JSON.parse(rawData || "[]");

        // 2️⃣ SHOW DEBUG ALERT 
        // This will show you exactly what is inside the array (check if it has 'phoneNumber' or 'phone')
        alert("FULL DATA: " + JSON.stringify(savedContacts)); 

        // --- STEP C: Send SMS ---
        if (savedContacts.length === 0) {
            alert("No emergency contacts saved! Please add contacts in Settings.");
            setLoading(false);
            return; // Stop here if no contacts
        } 
        
        console.log("Attempting to send Native SMS to", savedContacts.length, "contacts...");
        let successCount = 0;

        for (const contact of savedContacts) {
            try {
                // ✅ FIXED: I restored this line. It was missing in your code!
                // It checks for 'phoneNumber' first (which we fixed in EmergencyContacts.tsx), then fallbacks.
                const numberToSend = contact.phoneNumber || contact.phone || contact.number; 

                if (numberToSend) {
                    // @ts-ignore
                    await SmsSender.sendSMS({
                        phone: numberToSend, 
                        message: `HELP! I need assistance. My location is: ${locationString}`
                    });
                    successCount++;
                } else {
                    console.warn("Contact found but no phone number property:", contact);
                }
            } catch (smsError) {
                console.error(`Failed to send to ${contact.name}:`, smsError);
            }
        }

        if (successCount > 0) {
            alert(`SOS Sent to ${successCount} contacts!`);
        } else {
             // If loop finished but 0 sent, it usually means permission denied for SMS
             console.warn("SMS Logic ran but 0 messages sent.");
        }

        // --- STEP D: UI & Navigation ---
        setSosActive(true);
        navigate("/emergency");

    } catch (err: any) {
        console.error("SOS Activation Error:", err);
        alert("Failed to activate SOS: " + err.message);
    } finally {
        setLoading(false);
    }
  };

  /* --------------------------------
     4️⃣ DEACTIVATE SOS
  -------------------------------- */
  const deactivateSOS = async () => {
    setLoading(true);

    try {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }

      setSosActive(false);
      navigate("/");
    } catch (err) {
      console.error(err);
      alert("Failed to stop SOS");
    } finally {
      setLoading(false);
    }
  };

  /* --------------------------------
     UI RENDER
  -------------------------------- */
  return (
    <button
      onClick={sosActive ? deactivateSOS : activateSOS}
      disabled={loading}
      style={{
        position: "fixed",
        bottom: 24,
        right: 24,
        width: 72,
        height: 72,
        borderRadius: "50%",
        backgroundColor: sosActive ? "#16a34a" : "#e11d48",
        color: "white",
        border: "none",
        boxShadow: sosActive
          ? "0 0 30px rgba(22,163,74,0.8)"
          : "0 0 30px rgba(225,29,72,0.8)",
        cursor: "pointer",
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center"
      }}
      title={sosActive ? "Stop Emergency" : "Activate SOS"}
    >
      {loading ? (
        <span style={{ fontSize: "12px", fontWeight: "bold" }}>...</span>
      ) : sosActive ? (
        <X size={32} />
      ) : (
        <AlertTriangle size={32} />
      )}
    </button>
  );
}
