export const rooms = [
  { code: "CAB-101", name: "Pine View Cabin", type: "Deluxe", rate: 145, status: "occupied" },
  { code: "CAB-102", name: "Lakefront Cabin", type: "Premium", rate: 210, status: "available" },
  { code: "CAB-103", name: "Garden Cabin", type: "Standard", rate: 120, status: "cleaning" },
  { code: "CAB-104", name: "Family Cabin", type: "Family", rate: 260, status: "occupied" },
  { code: "CAB-105", name: "Forest Cabin", type: "Deluxe", rate: 165, status: "maintenance" }
];

export const bookings = [
  {
    id: "BKG-2401",
    guest: "Maya Hassan",
    room: "Pine View Cabin",
    checkInDay: "Mon",
    checkInDate: "12",
    nights: 3,
    guests: 2,
    paymentStatus: "paid"
  },
  {
    id: "BKG-2402",
    guest: "Omar Khalid",
    room: "Family Cabin",
    checkInDay: "Tue",
    checkInDate: "13",
    nights: 5,
    guests: 4,
    paymentStatus: "deposit"
  },
  {
    id: "BKG-2403",
    guest: "Sara Wilson",
    room: "Lakefront Cabin",
    checkInDay: "Fri",
    checkInDate: "16",
    nights: 2,
    guests: 2,
    paymentStatus: "pending"
  }
];

export const invoices = [
  { id: "INV-9001", guest: "Maya Hassan", total: 435, status: "paid" },
  { id: "INV-9002", guest: "Omar Khalid", total: 1300, status: "deposit" },
  { id: "INV-9003", guest: "Sara Wilson", total: 420, status: "pending" }
];
