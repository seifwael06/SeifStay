export function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

export function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(email));
}

export function validatePassword(password) {
  const value = String(password || "");
  return value.length >= 8 && /[A-Za-z]/.test(value) && /\d/.test(value);
}

export function validateDateRange(checkInDate, checkOutDate) {
  const checkIn = new Date(checkInDate);
  const checkOut = new Date(checkOutDate);

  if (Number.isNaN(checkIn.getTime()) || Number.isNaN(checkOut.getTime())) {
    return { ok: false, message: "Enter valid check-in and check-out dates." };
  }

  if (checkOut <= checkIn) {
    return { ok: false, message: "Check-out date must be after check-in date." };
  }

  return { ok: true, checkIn, checkOut };
}

export function nightsBetween(checkIn, checkOut) {
  return Math.max(1, Math.ceil((checkOut.getTime() - checkIn.getTime()) / 86400000));
}
