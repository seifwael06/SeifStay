import nodemailer from "nodemailer";

function emailEnabled(value) {
  return value && !String(value).includes("replace_me") && !String(value).includes("example.com");
}

function bookingDates(booking) {
  const checkIn = booking.checkInDate || booking.checkIn;
  const checkOut = booking.checkOutDate || booking.checkOut;
  return {
    checkIn: checkIn ? new Date(checkIn).toLocaleDateString("en-US") : "",
    checkOut: checkOut ? new Date(checkOut).toLocaleDateString("en-US") : ""
  };
}

function buildBookingEmail({ booking, invoice }) {
  const dates = bookingDates(booking);
  const invoiceNumber = invoice?.number ? `\nInvoice: ${invoice.number}` : "";
  const subject = `Booking confirmed: ${booking.bookingId || booking.reference}`;
  const text = [
    `Hi ${booking.userName},`,
    "",
    `Your booking for ${booking.roomName} is confirmed.`,
    `Dates: ${dates.checkIn} to ${dates.checkOut}`,
    `Guests: ${booking.guests}`,
    `Total: $${Number(booking.totalPrice || 0).toLocaleString()}`,
    `Payment status: ${booking.paymentStatus}`,
    invoiceNumber.trim(),
    "",
    "Your QR check-in code is available in your SeifStay profile."
  ].filter(Boolean).join("\n");

  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.55;color:#152033">
      <h2 style="margin:0 0 12px">Booking confirmed</h2>
      <p>Hi ${booking.userName}, your booking for <strong>${booking.roomName}</strong> is confirmed.</p>
      <table style="border-collapse:collapse;margin:16px 0">
        <tr><td style="padding:6px 16px 6px 0;color:#64748b">Dates</td><td>${dates.checkIn} to ${dates.checkOut}</td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#64748b">Guests</td><td>${booking.guests}</td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#64748b">Total</td><td>$${Number(booking.totalPrice || 0).toLocaleString()}</td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#64748b">Payment</td><td>${booking.paymentStatus}</td></tr>
        ${invoice?.number ? `<tr><td style="padding:6px 16px 6px 0;color:#64748b">Invoice</td><td>${invoice.number}</td></tr>` : ""}
      </table>
      <p>Your QR check-in code is available in your SeifStay profile.</p>
    </div>
  `;

  return { subject, text, html };
}

async function sendWithSendGrid({ to, from, subject, text, html }) {
  const response = await fetch("https://api.sendgrid.com/v3/mail/send", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.SENDGRID_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: to }] }],
      from: { email: from.replace(/^.*<|>.*$/g, "") || from },
      subject,
      content: [
        { type: "text/plain", value: text },
        { type: "text/html", value: html }
      ]
    })
  });

  if (!response.ok) throw new Error("SendGrid email failed.");
}

async function sendWithMailgun({ to, from, subject, text, html }) {
  const domain = process.env.MAILGUN_DOMAIN;
  const body = new URLSearchParams({ from, to, subject, text, html });
  const response = await fetch(`https://api.mailgun.net/v3/${domain}/messages`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`api:${process.env.MAILGUN_API_KEY}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body
  });

  if (!response.ok) throw new Error("Mailgun email failed.");
}

async function sendWithSmtp({ to, from, subject, text, html }) {
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT || 587),
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });

  return transporter.sendMail({
    from,
    to,
    subject,
    text,
    html
  });
}

export async function sendBookingConfirmation({ to, booking, invoice }) {
  const from = process.env.EMAIL_FROM || "SeifStay <no-reply@seifstay.local>";
  const email = buildBookingEmail({ booking, invoice });

  try {
    if (emailEnabled(process.env.SENDGRID_API_KEY)) {
      await sendWithSendGrid({ to, from, ...email });
      return { sent: true, provider: "sendgrid" };
    }

    if (emailEnabled(process.env.MAILGUN_API_KEY) && emailEnabled(process.env.MAILGUN_DOMAIN)) {
      await sendWithMailgun({ to, from, ...email });
      return { sent: true, provider: "mailgun" };
    }

    if (emailEnabled(process.env.EMAIL_HOST) && emailEnabled(process.env.EMAIL_USER) && emailEnabled(process.env.EMAIL_PASS)) {
      await sendWithSmtp({ to, from, ...email });
      return { sent: true, provider: "smtp" };
    }

    return { sent: false, provider: "not-configured" };
  } catch (error) {
    console.error("Transactional email failed:", error);
    return { sent: false, provider: "failed", error: error.message };
  }
}
