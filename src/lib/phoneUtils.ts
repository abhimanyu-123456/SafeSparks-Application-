/**
 * Utility to format phone numbers automatically
 * Handles various formats and adds country code if missing
 */

export const formatPhoneNumber = (phoneNumber: string, defaultCountryCode: string = '+91'): string => {
  if (!phoneNumber) return '';

  // Remove all non-digit characters except +
  let cleaned = phoneNumber.replace(/[^\d+]/g, '');

  // If already has +, return as is
  if (cleaned.startsWith('+')) {
    return cleaned;
  }

  // If starts with country code without +, add it
  if (cleaned.startsWith('91') && cleaned.length === 12) {
    return '+' + cleaned;
  }

  // If 10 digits (Indian format), add default country code
  if (cleaned.length === 10) {
    return defaultCountryCode + cleaned;
  }

  // If less than 10 digits, might be invalid but try with country code
  if (cleaned.length > 0) {
    return defaultCountryCode + cleaned;
  }

  return phoneNumber; // Return original if can't format
};

/**
 * Validate if phone number is in correct format
 */
export const isValidPhoneNumber = (phoneNumber: string): boolean => {
  const formatted = formatPhoneNumber(phoneNumber);
  
  // Must start with + and have 10-15 digits
  if (!/^\+\d{10,15}$/.test(formatted)) {
    return false;
  }

  // Indian numbers: +91 followed by 10 digits
  if (formatted.startsWith('+91')) {
    return formatted.length === 13; // +91 + 10 digits
  }

  // US/Canada: +1 followed by 10 digits
  if (formatted.startsWith('+1')) {
    return formatted.length === 12; // +1 + 10 digits
  }

  // Other countries: at least 10 digits total
  return formatted.length >= 11;
};

/**
 * Get validation error message
 */
export const getPhoneValidationError = (phoneNumber: string): string | null => {
  if (!phoneNumber || phoneNumber.trim() === '') {
    return 'Phone number is required';
  }

  const cleaned = phoneNumber.replace(/[^\d+]/g, '');
  
  // Check if it's just digits (no +)
  if (!/^\+/.test(cleaned) && cleaned.length !== 10) {
    return 'Indian mobile number must be 10 digits';
  }

  // Check if formatted number is valid
  if (!isValidPhoneNumber(phoneNumber)) {
    return 'Please enter a valid phone number';
  }

  return null; // Valid!
};

/**
 * Format phone number for display (pretty format)
 */
export const displayPhoneNumber = (phoneNumber: string): string => {
  const formatted = formatPhoneNumber(phoneNumber);
  
  // Indian format: +91 12345 67890
  if (formatted.startsWith('+91') && formatted.length === 13) {
    return `+91 ${formatted.slice(3, 8)} ${formatted.slice(8)}`;
  }

  // US format: +1 (234) 567-8900
  if (formatted.startsWith('+1') && formatted.length === 12) {
    return `+1 (${formatted.slice(2, 5)}) ${formatted.slice(5, 8)}-${formatted.slice(8)}`;
  }

  return formatted;
};

/**
 * Check if phone number looks like Indian number
 */
export const isIndianNumber = (phoneNumber: string): boolean => {
  const cleaned = phoneNumber.replace(/[^\d]/g, '');
  // Indian mobile numbers start with 6, 7, 8, or 9
  return cleaned.length === 10 && /^[6-9]/.test(cleaned);
};
