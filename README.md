# SeifStay

SeifStay is a Next.js hotel and stay-booking web app. Guests can browse curated rooms, cabins, villas, lodges, city lofts, meeting rooms, and resorts, create an account, book a stay, choose cash or card-style sandbox payment, and receive a QR code for check-in. Admin users can manage bookings, users, room details, room status, revenue summaries, and the booking calendar.

The reservation flow allocates individual room nights using a unique database index for guest bookings and administrative date changes. Check-in requires an administrator token and accepts only bookings in the reserved state. The card option is a demonstration that accepts sample text without charging or storing card information; bookings remain pending. Cash is payable on arrival. Booking, invoice, user and allocation updates are not yet a single multi-document transaction; interrupted operations and historical allocations require further recovery and migration work before production use.

The seed script deletes existing users, rooms, bookings, invoices, check-ins and room-night allocations in its target database. Use it only after confirming that the database is disposable.

## What Was Fixed

- `npm run dev` now starts the development server with `next dev`. It was incorrectly using `next start`, which is only for production builds.
- The stale `.next` build cache was blocking Next.js from writing development files. Moving the old `.next` folder allowed the app to build and run again.
- The seed script, `.env.example`, and local database name now agree on `seifstay`.
- The duplicate MongoDB email index warning in the user model was removed.
- The lint command now uses a non-interactive ESLint setup.

## Requirements

- Node.js 20, 22, or 24. Avoid Node 25 because it may hang during Next.js startup/build.
- npm
- MongoDB Community Server, MongoDB Compass, Docker MongoDB, or MongoDB Atlas
- A terminal in this project folder

On this Windows PowerShell setup, `npm` may be blocked by the execution policy. Use `npm.cmd` instead. Example:

```bash
npm.cmd run dev
```

## Quick Start

1. Install dependencies:

   ```bash
   npm.cmd install
   ```

2. Create `.env.local` from `.env.example` if it does not already exist:

   ```bash
   copy .env.example .env.local
   ```

3. Start MongoDB locally or use MongoDB Atlas.

4. Seed the database:

   ```bash
   npm.cmd run seed
   ```

5. Start the app:

   ```bash
   npm.cmd run dev
   ```

6. Open:

   ```text
   http://localhost:3000
   ```

## Environment File

Your `.env.local` should look like this for local development:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/seifstay
JWT_SECRET=seifstay-local-development-secret
NEXT_PUBLIC_APP_URL=http://localhost:3000
ADMIN_EMAILS=admin@seifstay.com
SENDGRID_API_KEY=replace_me
MAILGUN_API_KEY=replace_me
MAILGUN_DOMAIN=example.com
EMAIL_HOST=smtp.example.com
EMAIL_PORT=587
EMAIL_USER=mailer@example.com
EMAIL_PASS=replace_me
EMAIL_FROM="SeifStay <mailer@example.com>"
```

Required values:

- `MONGODB_URI`: database connection string.
- `JWT_SECRET`: secret used for login tokens.
- `NEXT_PUBLIC_APP_URL`: browser URL for the app.
- `ADMIN_EMAILS`: comma-separated emails that should become admins when they sign up.

Optional values:

- `SENDGRID_API_KEY`, `MAILGUN_API_KEY`, `MAILGUN_DOMAIN`, and `EMAIL_*`: enable booking confirmation emails. If not configured, bookings still work.

## Database Manual

SeifStay uses MongoDB through Mongoose.

Database name:

```text
seifstay
```

Local connection string:

```text
mongodb://127.0.0.1:27017/seifstay
```

Main collections:

- `users`: guest/admin accounts, passwords, roles, phone numbers, and linked bookings.
- `rooms`: room catalogue, categories, images, capacity, price, and status.
- `bookings`: reservations, dates, guest count, payment status, QR token, and room/user links.
- `invoices`: booking invoice number, line items, total, and invoice status.
- `checkins`: QR check-in validation records.

### Option A: Local MongoDB

1. Install MongoDB Community Server.
2. Start MongoDB. On Windows, if MongoDB is not running as a service:

   ```bash
   mongod --dbpath C:\data\db
   ```

3. Keep MongoDB running while using SeifStay.
4. Confirm `.env.local` contains:

   ```env
   MONGODB_URI=mongodb://127.0.0.1:27017/seifstay
   ```

5. Seed sample data:

   ```bash
   npm.cmd run seed
   ```

### Option B: MongoDB Atlas

1. Create a MongoDB Atlas cluster.
2. Create a database user.
3. Allow your IP address in Network Access.
4. Copy the Atlas connection string.
5. Replace `MONGODB_URI` in `.env.local`, for example:

   ```env
   MONGODB_URI=mongodb+srv://USER:PASSWORD@cluster-name.mongodb.net/seifstay
   ```

6. Seed sample data:

   ```bash
   npm.cmd run seed
   ```

## Sample Accounts

After running `npm.cmd run seed`, these accounts are available:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@seifstay.com` | `password123` |
| Guest | `maya@example.com` | `password123` |
| Guest | `omar@example.com` | `password123` |

You can also create a new admin by adding the email to `ADMIN_EMAILS` in `.env.local`, then signing up with that same email.

## User Manual

### Browse Rooms

1. Open `http://localhost:3000`.
2. Use the search box to search by city, room, category, or landmark.
3. Use category buttons to filter stays.
4. Use the guest control to match the number of guests.
5. Select `Reserve` on a room.

### Create an Account

1. Click `Sign up`.
2. Enter name, phone, email, and password.
3. Password must be at least 8 characters and include a letter and a number.
4. After signup, the account is stored in MongoDB.

### Login

1. Click `Login`.
2. Enter email and password.
3. Your booking history and QR codes appear in your profile.

### Make a Booking

1. Select a room.
2. Login or sign up if needed.
3. Choose check-in and check-out dates.
4. Choose `Credit card` or `Cash`.
5. For card mode, choose `30% deposit` or `Full payment`.
6. Click `Confirm booking`.
7. The booking is saved to MongoDB and a QR code is generated.

### View Profile and QR Code

1. Click your user name in the top bar.
2. View booking history.
3. Use the QR code shown beside the booking for check-in.
4. Use the password form to change your password.

### Admin Dashboard

1. Login with `admin@seifstay.com`.
2. Click `Admin`.
3. Use:
   - `Overview` for totals, revenue, occupancy, recent bookings, and recent users.
   - `Calendar` for upcoming reservations.
   - `Users` to enable or disable accounts.
   - `Bookings` to edit or delete bookings.
   - `Cabins` to edit room details.
   - `Room status` to view available, occupied, cleaning, and maintenance rooms.

## Development Commands

Install dependencies:

```bash
npm.cmd install
```

Run the development server:

```bash
npm.cmd run dev
```

Build for production:

```bash
npm.cmd run build
```

Run production server after building:

```bash
npm.cmd run start
```

Run lint:

```bash
npm.cmd run lint
```

Seed database:

```bash
npm.cmd run seed
```

## Troubleshooting

### PowerShell says npm.ps1 cannot be loaded

Use:

```bash
npm.cmd run dev
```

Or change the PowerShell execution policy if you know you want that system-wide.

### App hangs at Starting or build never finishes

The `.next` cache may be stale or locked, especially in a OneDrive folder. Close any running app terminals, then rename or delete `.next`:

```bash
ren .next .next-stale
```

Then run:

```bash
npm.cmd run dev
```

### Port 3000 is already used

Run on another port:

```bash
npm.cmd run dev -- --port 3001
```

Open:

```text
http://localhost:3001
```

### Signup, login, or booking fails

MongoDB is probably not running or `MONGODB_URI` is wrong. Start MongoDB, check `.env.local`, then run:

```bash
npm.cmd run seed
```

### Room list appears but accounts do not work

The room API can show offline sample rooms when MongoDB is unavailable. Accounts, bookings, admin tools, invoices, and QR check-ins need MongoDB.

## Verified

These checks were run successfully:

```bash
npm.cmd run lint
npm.cmd run build
```

The local app was also verified at:

```text
http://127.0.0.1:3000
http://127.0.0.1:3000/api/rooms
```
