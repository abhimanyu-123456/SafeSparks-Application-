export type EmergencyContact = {
  name: string;
  phone: string;
};

const KEY = "emergency_contacts";

export function getContacts(): EmergencyContact[] {
  const raw = localStorage.getItem(KEY);
  return raw ? JSON.parse(raw) : [];
}

export function saveContacts(contacts: EmergencyContact[]) {
  localStorage.setItem(KEY, JSON.stringify(contacts));
}
