import "./globals.css";

export const metadata = {
  title: "SeifStay",
  description: "Book SeifStay cabins, suites, villas, and meeting rooms with guest checkout, card payments, cash booking, and QR check-in."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
