export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

/** 6 to 15 digits, written with or without +, spaces, dots, dashes or brackets. */
export function isValidPhone(value: string): boolean {
  const typed = value.trim();
  const digits = typed.replace(/\D/g, "");
  return typed.length <= 32 && /^\+?[\d\s().-]+$/.test(typed) && digits.length >= 6 && digits.length <= 15;
}

export function isValidFullName(value: string): boolean {
  return value.trim().length >= 2;
}
