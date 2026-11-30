import { getUserProfile } from "@/utils/userProfile";

export async function sendEmergencySMS(
  phone: string,
  lat: number,
  lng: number
) {
  const profile = getUserProfile();

  const name = profile?.name || "Unknown";
  const city = profile?.city || "Unknown city";

  const message = `
🚨 EMERGENCY ALERT 🚨

Name: ${name}
City: ${city}

Live Location:
https://www.google.com/maps?q=${lat},${lng}

Please help immediately!
`;

  await fetch("http://localhost:5000/api/sms/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      phone,
      message,
    }),
  });
}
