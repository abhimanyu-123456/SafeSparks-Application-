import { useState, useEffect } from "react";
import { saveContacts, getContacts, EmergencyContact } from "@/utils/emergencyContacts";
import { useNavigate } from "react-router-dom";

export default function EmergencyContacts() {
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    // Load existing contacts on startup
    const loaded = getContacts();
    setContacts(loaded);
    
    // Safety check: Ensure the correct key exists in localStorage for the SOS button
    const rawSOS = localStorage.getItem('emergencyContacts');
    
    // Only run this if SOS data is missing but we have contacts loaded
    if (!rawSOS && loaded.length > 0) {
        const mappedForSOS = loaded.map(c => ({
            name: c.name,
            phoneNumber: c.phone // 👈 FIXED: Removed "|| c.phoneNumber" to stop the error
        }));
        localStorage.setItem('emergencyContacts', JSON.stringify(mappedForSOS));
    }
  }, []);

  function addContact() {
    if (!name || !phone) {
      alert("Enter name and phone");
      return;
    }

    // 1. Update the Local React State
    const newContact = { name, phone };
    const updated = [...contacts, newContact];
    setContacts(updated);

    // 2. Save using your existing utility (for display)
    saveContacts(updated);

    // 3. 🔴 CRITICAL FIX FOR SOS BUTTON 🔴
    // We explicitly save to 'emergencyContacts' key so the native SOS button can find it.
    const sosData = updated.map(c => ({
        name: c.name,
        phoneNumber: c.phone 
    }));
    
    localStorage.setItem('emergencyContacts', JSON.stringify(sosData));
    console.log("✅ Saved for SOS Button:", sosData);

    setName("");
    setPhone("");
  }

  function removeContact(index: number) {
    const updated = contacts.filter((_, i) => i !== index);
    setContacts(updated);
    
    // 2. Save using utility
    saveContacts(updated);

    // 3. 🔴 CRITICAL FIX: Sync removal with SOS storage
    const sosData = updated.map(c => ({
        name: c.name,
        phoneNumber: c.phone 
    }));
    localStorage.setItem('emergencyContacts', JSON.stringify(sosData));
  }

  return (
    <div className="max-w-md mx-auto p-4 space-y-4">
      <h1 className="text-xl font-bold">Emergency Contacts</h1>

      <input
        placeholder="Name"
        className="w-full border p-2 rounded text-black" 
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <input
        placeholder="Phone (+91...)"
        className="w-full border p-2 rounded text-black"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
      />

      <button
        onClick={addContact}
        className="w-full bg-red-600 text-white py-2 rounded font-semibold"
      >
        Add Contact
      </button>

      <ul className="space-y-2">
        {contacts.map((c, i) => (
          <li key={i} className="flex justify-between items-center border p-2 rounded bg-gray-50">
            <span className="text-black font-medium">{c.name} – {c.phone}</span>
            <button onClick={() => removeContact(i)} className="text-red-600 font-bold px-2">
              Remove
            </button>
          </li>
        ))}
     </ul>

      <button
        onClick={() => navigate("/")}
        className="w-full bg-gray-700 text-white py-2 rounded"
      >
        Back
      </button>
    </div>
  );
}
