export interface UserProfile {
  name: string;
  gender: string;
  city: string;
  phone: string;
  email: string;
}

const PROFILE_KEY = "user_profile";

export function saveUserProfile(profile: UserProfile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

export function getUserProfile(): UserProfile | null {
  const data = localStorage.getItem(PROFILE_KEY);
  return data ? JSON.parse(data) : null;
}

export function clearUserProfile() {
  localStorage.removeItem(PROFILE_KEY);
}
