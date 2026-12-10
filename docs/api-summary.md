# API Summary

## Authentication

- `POST /api/auth/login`
- Body: `email`, `password`
- Returns: signed JWT and user profile

## Rooms

- `GET /api/rooms`
- `POST /api/rooms`
- Stores cabin code, name, type, rate, capacity, amenities, and status.

## Bookings

- `GET /api/bookings`
- `POST /api/bookings`
- Checks for overlapping reservations before creating a booking.
- Creates a QR token for check-in.

## Check-in

- `POST /api/checkin`
- Body: `reference`
- Validates the booking and updates status to `checked-in`.

## Invoices

- `GET /api/invoices`
- `POST /api/invoices`
- Creates invoice records from booking line items.

## Payments

- `POST /api/payments`
- Uses Stripe payment intents when `STRIPE_SECRET_KEY` is configured.
- Returns a sandbox placeholder response when Stripe is not configured.
