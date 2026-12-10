const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/seifstay";

const userSchema = new mongoose.Schema(
  {
    name: String,
    email: String,
    passwordHash: { type: String, select: false },
    role: String,
    phone: String,
    disabled: Boolean,
    bookings: [{ type: mongoose.Schema.Types.ObjectId, ref: "Booking" }]
  },
  { timestamps: true }
);

const roomSchema = new mongoose.Schema(
  {
    code: String,
    name: String,
    description: String,
    category: String,
    location: String,
    landmark: String,
    price: Number,
    rate: Number,
    type: String,
    capacity: Number,
    images: [String],
    amenities: [String],
    availability: Boolean,
    status: String
  },
  { timestamps: true }
);

const bookingSchema = new mongoose.Schema({}, { strict: false });
const invoiceSchema = new mongoose.Schema({}, { strict: false });
const checkInSchema = new mongoose.Schema({}, { strict: false });
const bookingNightSchema = new mongoose.Schema({}, { strict: false });

const User = mongoose.models.User || mongoose.model("User", userSchema);
const Room = mongoose.models.Room || mongoose.model("Room", roomSchema);
const Booking = mongoose.models.Booking || mongoose.model("Booking", bookingSchema);
const Invoice = mongoose.models.Invoice || mongoose.model("Invoice", invoiceSchema);
const CheckIn = mongoose.models.CheckIn || mongoose.model("CheckIn", checkInSchema);
const BookingNight = mongoose.models.BookingNight || mongoose.model("BookingNight", bookingNightSchema);

const rooms = [
  ["PAR-SKY", "Eiffel View Sky Suite", "Paris, France", "Eiffel Tower", "Suites", 2, 235],
  ["SAN-VIL", "Caldera Sunset Villa", "Santorini, Greece", "Oia", "Beach Villas", 4, 310],
  ["BAL-CAB", "Ubud Jungle Cabin", "Bali, Indonesia", "Ubud", "Cabins", 3, 148],
  ["MAL-LAG", "Lagoon Water Villa", "Maldives", "North Male Atoll", "Beach Villas", 2, 420],
  ["DXB-LOF", "Downtown Dubai Loft", "Dubai, UAE", "Burj Khalifa", "City Lofts", 3, 260],
  ["TYO-MTG", "Shibuya Creative Meeting Room", "Tokyo, Japan", "Shibuya Crossing", "Meeting Rooms", 10, 180],
  ["NYC-LOF", "Manhattan City Loft", "New York, USA", "Times Square", "City Lofts", 2, 290],
  ["ROM-TER", "Colosseum Terrace Suite", "Rome, Italy", "Colosseum", "Suites", 2, 220],
  ["SYD-FAM", "Harbour Family Stay", "Sydney, Australia", "Sydney Opera House", "Family Stays", 5, 275],
  ["CAI-PYR", "Pyramid View Suite", "Cairo, Egypt", "Giza Pyramids", "Suites", 3, 165],
  ["LON-BRD", "Westminster Boardroom", "London, UK", "Big Ben", "Meeting Rooms", 12, 210],
  ["VEN-CAN", "Canal Balcony Suite", "Venice, Italy", "Grand Canal", "Suites", 2, 255],
  ["BKK-RIV", "Riverside Bangkok Loft", "Bangkok, Thailand", "Chao Phraya River", "City Lofts", 3, 135],
  ["BCN-FAM", "Gaudi Family Apartment", "Barcelona, Spain", "Sagrada Familia", "Family Stays", 6, 240],
  ["IST-STR", "Bosphorus Strategy Room", "Istanbul, Turkey", "Hagia Sophia", "Meeting Rooms", 8, 155],
  ["CPT-TAB", "Table Mountain Villa", "Cape Town, South Africa", "Table Mountain", "Beach Villas", 4, 230],
  ["RIO-COP", "Copacabana Beach Villa", "Rio de Janeiro, Brazil", "Christ the Redeemer", "Beach Villas", 5, 250],
  ["KYO-GDN", "Arashiyama Garden Cabin", "Kyoto, Japan", "Bamboo Grove", "Cabins", 2, 175],
  ["PET-DES", "Desert Heritage Cabin", "Petra, Jordan", "The Treasury", "Cabins", 3, 140],
  ["QUE-LAK", "Lake Wakatipu Family Lodge", "Queenstown, New Zealand", "Lake Wakatipu", "Family Stays", 6, 285],
  ["ZMT-ALP", "Matterhorn Alpine Lodge", "Zermatt, Switzerland", "Matterhorn", "Mountain Lodges", 4, 340],
  ["MRK-RST", "Medina Courtyard Resort", "Marrakech, Morocco", "Jemaa el-Fnaa", "Resorts", 4, 190],
  ["HNL-BNG", "Waikiki Island Bungalow", "Honolulu, USA", "Waikiki Beach", "Island Bungalows", 3, 315],
  ["SIN-PNT", "Marina Bay Penthouse", "Singapore", "Marina Bay Sands", "Penthouses", 4, 390],
  ["AMS-LOF", "Canal House Loft", "Amsterdam, Netherlands", "Prinsengracht", "City Lofts", 2, 205],
  ["SEL-SUI", "Namsan Tower Suite", "Seoul, South Korea", "N Seoul Tower", "Suites", 2, 185],
  ["LIS-FAM", "Alfama Family Residence", "Lisbon, Portugal", "Sao Jorge Castle", "Family Stays", 5, 210],
  ["PRG-SUI", "Old Town Clock Suite", "Prague, Czech Republic", "Astronomical Clock", "Suites", 2, 170],
  ["VIE-MTG", "Ringstrasse Executive Room", "Vienna, Austria", "State Opera", "Meeting Rooms", 14, 225],
  ["DOH-PNT", "Corniche Skyline Penthouse", "Doha, Qatar", "Museum of Islamic Art", "Penthouses", 4, 330],
  ["MCT-RST", "Qurum Beach Resort Room", "Muscat, Oman", "Mutrah Corniche", "Resorts", 3, 175],
  ["ALU-CMP", "AlUla Heritage Desert Camp", "AlUla, Saudi Arabia", "Hegra", "Desert Camps", 2, 245],
  ["BNF-LOD", "Lake Louise Mountain Lodge", "Banff, Canada", "Lake Louise", "Mountain Lodges", 4, 300],
  ["REK-CAB", "Northern Lights Cabin", "Reykjavik, Iceland", "Hallgrimskirkja", "Cabins", 2, 215],
  ["EDI-FAM", "Castle View Family Flat", "Edinburgh, Scotland", "Edinburgh Castle", "Family Stays", 5, 230],
  ["MIA-VIL", "South Beach Pool Villa", "Miami, USA", "Ocean Drive", "Beach Villas", 6, 360],
  ["TUL-RST", "Tulum Wellness Resort", "Tulum, Mexico", "Mayan Ruins", "Resorts", 3, 260],
  ["NBO-MTG", "Nairobi Safari Boardroom", "Nairobi, Kenya", "Nairobi National Park", "Meeting Rooms", 10, 145],
  ["ATH-SUI", "Acropolis Boutique Suite", "Athens, Greece", "Acropolis", "Suites", 2, 190],
  ["MUN-LOF", "Marienplatz City Loft", "Munich, Germany", "Marienplatz", "City Lofts", 3, 195],
  ["OSL-LOD", "Fjord View Lodge", "Oslo, Norway", "Oslofjord", "Mountain Lodges", 4, 285],
  ["HKT-BNG", "Phi Phi Island Bungalow", "Phuket, Thailand", "Phi Phi Islands", "Island Bungalows", 2, 185],
  ["FJI-BNG", "Coral Coast Bungalow", "Fiji", "Coral Coast", "Island Bungalows", 3, 295],
  ["LAX-PNT", "Hollywood Hills Penthouse", "Los Angeles, USA", "Hollywood Sign", "Penthouses", 4, 410],
  ["BOS-FAM", "Beacon Hill Family Home", "Boston, USA", "Freedom Trail", "Family Stays", 5, 245],
  ["SSH-RST", "Red Sea Resort Suite", "Sharm El Sheikh, Egypt", "Naama Bay", "Resorts", 4, 205],
  ["NEO-CMP", "Gulf Desert Design Camp", "NEOM, Saudi Arabia", "Gulf of Aqaba", "Desert Camps", 2, 275],
  ["GVA-MTG", "Lake Geneva Conference Suite", "Geneva, Switzerland", "Jet d'Eau", "Meeting Rooms", 16, 260],
  ["GRX-SUI", "Alhambra Garden Suite", "Granada, Spain", "Alhambra", "Suites", 2, 160],
  ["HAN-LOF", "Old Quarter Studio Loft", "Hanoi, Vietnam", "Hoan Kiem Lake", "City Lofts", 2, 110]
];

const categoryImages = {
  Cabins: "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=900&q=80",
  Suites: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80",
  "Beach Villas": "https://images.unsplash.com/photo-1506929562872-bb421503ef21?auto=format&fit=crop&w=900&q=80",
  "City Lofts": "https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=900&q=80",
  "Family Stays": "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=900&q=80",
  "Meeting Rooms": "https://images.unsplash.com/photo-1517502884422-41eaead166d4?auto=format&fit=crop&w=900&q=80",
  Resorts: "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=900&q=80",
  "Mountain Lodges": "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=80",
  "Desert Camps": "https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=900&q=80",
  "Island Bungalows": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80",
  Penthouses: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=900&q=80"
};

async function seed() {
  await mongoose.connect(MONGODB_URI);
  await Promise.all([BookingNight.deleteMany({}), CheckIn.deleteMany({}), Invoice.deleteMany({}), Booking.deleteMany({}), User.deleteMany({}), Room.deleteMany({})]);

  const passwordHash = await bcrypt.hash("password123", 12);

  await User.insertMany([
    { name: "Admin Manager", email: "admin@seifstay.com", passwordHash, role: "admin", phone: "+971500000001", disabled: false, bookings: [] },
    { name: "Maya Hassan", email: "maya@example.com", passwordHash, role: "guest", phone: "+971500000003", disabled: false, bookings: [] },
    { name: "Omar Khalid", email: "omar@example.com", passwordHash, role: "guest", phone: "+971500000004", disabled: false, bookings: [] }
  ]);

  await Room.insertMany(rooms.map(([code, name, location, landmark, category, capacity, price]) => ({
    code,
    name,
    location,
    landmark,
    category,
    capacity,
    price,
    rate: price,
    type: category,
    description: `Premium ${category.toLowerCase()} stay near ${landmark} with modern comfort, service support, and QR check-in.`,
    images: [categoryImages[category]],
    amenities: ["Wi-Fi", "Concierge", "QR check-in", "Breakfast"],
    availability: true,
    status: "available"
  })));

  await mongoose.disconnect();
  console.log("Seed data created.");
  console.log("Admin: admin@seifstay.com / password123");
  console.log("Guests: maya@example.com, omar@example.com / password123");
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
