import QRCode from "qrcode";

export async function createCheckInQr({ bookingId, guestId }) {
  const payload = JSON.stringify({
    bookingId,
    guestId,
    issuedAt: new Date().toISOString()
  });

  return QRCode.toDataURL(payload);
}
