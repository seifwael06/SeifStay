"use client";

import {
  BedDouble,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Hotel,
  Landmark,
  LockKeyhole,
  LogIn,
  LogOut,
  MapPin,
  Minus,
  Mountain,
  Moon,
  Palmtree,
  Plus,
  QrCode,
  Search,
  ShieldCheck,
  Star,
  Sun,
  TentTree,
  UserCircle,
  UserPlus,
  Users,
  Wallet,
  Waves,
  X
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import AdminDashboard from "@/components/AdminDashboard";

const tokenKey = "seifstay-token";
const fallbackImage = "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80";

const categoryIcons = {
  All: Building2,
  Cabins: BedDouble,
  Suites: Landmark,
  "Beach Villas": Waves,
  "City Lofts": Building2,
  "Family Stays": Users,
  "Meeting Rooms": BriefcaseBusiness,
  Resorts: Hotel,
  "Mountain Lodges": Mountain,
  "Desert Camps": TentTree,
  "Island Bungalows": Palmtree,
  Penthouses: ShieldCheck
};

function formatMoney(value) {
  return `$${Number(value || 0).toLocaleString()}`;
}

function defaultDates() {
  const start = new Date();
  start.setDate(start.getDate() + 1);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return {
    checkInDate: start.toISOString().slice(0, 10),
    checkOutDate: end.toISOString().slice(0, 10)
  };
}

export default function Home() {
  const [darkMode, setDarkMode] = useState(false);
  const [rooms, setRooms] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [guests, setGuests] = useState(2);
  const [token, setToken] = useState("");
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [booking, setBooking] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [paymentType, setPaymentType] = useState("deposit");
  const [dates, setDates] = useState(defaultDates);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const savedToken = window.localStorage.getItem(tokenKey) || "";
    if (savedToken) {
      setToken(savedToken);
      loadProfile(savedToken);
    }
    loadRooms();
  }, []);

  async function api(path, options = {}, activeToken = token) {
    const response = await fetch(path, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(activeToken ? { Authorization: `Bearer ${activeToken}` } : {}),
        ...(options.headers || {})
      }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || "Request failed.");
    return data;
  }

  async function loadRooms() {
    setLoadingRooms(true);
    try {
      const data = await api("/api/rooms", {}, "");
      setRooms(data.rooms || []);
      if (data.offline && data.message) {
        setMessage(data.message);
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoadingRooms(false);
    }
  }

  async function loadProfile(activeToken = token) {
    try {
      const data = await api("/api/auth/me", {}, activeToken);
      setUser(data.user);
    } catch {
      window.localStorage.removeItem(tokenKey);
      setToken("");
      setUser(null);
    }
  }

  const categories = useMemo(() => {
    const labels = ["All", ...new Set(rooms.map((room) => room.category).filter(Boolean))];
    return labels.map((label) => ({ label, icon: categoryIcons[label] || Building2 }));
  }, [rooms]);

  const filteredRooms = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    return rooms.filter((room) => {
      const matchesCategory = category === "All" || room.category === category;
      const matchesGuests = room.capacity >= guests;
      const matchesSearch =
        !normalizedSearch ||
        [room.name, room.location, room.landmark, room.category].some((value) => String(value || "").toLowerCase().includes(normalizedSearch));
      return matchesCategory && matchesGuests && matchesSearch;
    });
  }, [category, guests, rooms, search]);

  async function handleAuth(event) {
    event.preventDefault();
    setAuthLoading(true);
    setMessage("");

    const form = new FormData(event.currentTarget);
    const payload = {
      name: form.get("name"),
      email: form.get("email"),
      password: form.get("password"),
      phone: form.get("phone")
    };

    try {
      const data = await api(authMode === "signup" ? "/api/auth/register" : "/api/auth/login", {
        method: "POST",
        body: JSON.stringify(payload)
      }, "");
      window.localStorage.setItem(tokenKey, data.token);
      setToken(data.token);
      setUser(data.user);
      setAuthMode(null);
      setProfileOpen(authMode === "signup");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setAuthLoading(false);
    }
  }

  function logout() {
    window.localStorage.removeItem(tokenKey);
    setToken("");
    setUser(null);
    setProfileOpen(false);
    setAdminOpen(false);
  }

  async function changePassword(event) {
    event.preventDefault();
    setMessage("");
    const form = new FormData(event.currentTarget);

    try {
      const data = await api("/api/auth/change-password", {
        method: "PATCH",
        body: JSON.stringify({
          currentPassword: form.get("currentPassword"),
          newPassword: form.get("newPassword")
        })
      });
      setMessage(data.message);
      event.currentTarget.reset();
    } catch (error) {
      setMessage(error.message);
    }
  }

  function openBooking(room) {
    setSelectedRoom(room);
    setBooking(null);
    setPaymentMethod("card");
    setPaymentType("deposit");
    setDates(defaultDates());
    setMessage("");
  }

  async function createBooking(event) {
    event.preventDefault();
    if (!user) {
      setMessage("Create an account or log in before booking.");
      return;
    }

    setBookingLoading(true);
    setMessage("");
    try {
      const data = await api("/api/bookings", {
        method: "POST",
        body: JSON.stringify({
          roomId: selectedRoom.id,
          checkInDate: dates.checkInDate,
          checkOutDate: dates.checkOutDate,
          guests,
          paymentType: paymentMethod === "card" ? paymentType : "arrival"
        })
      });
      setBooking(data.booking);
      await loadProfile();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBookingLoading(false);
    }
  }

  return (
    <main className="site" data-theme={darkMode ? "dark" : "light"}>
      <header className="top-nav">
        <a className="brand" href="#rooms" aria-label="SeifStay home">
          <span className="brand-icon"><BedDouble size={22} /></span>
          <span>SeifStay</span>
        </a>

        <div className="top-actions">
          {user?.role === "admin" && (
            <button className="ghost-button" type="button" onClick={() => setAdminOpen(true)}>
              <ShieldCheck size={18} />
              <span>Admin</span>
            </button>
          )}
          <button className="icon-button" type="button" onClick={() => setDarkMode((value) => !value)} aria-label="Toggle dark mode">
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          {user ? (
            <button className="user-chip" type="button" onClick={() => setProfileOpen(true)}>
              <UserCircle size={18} />
              <span>{user.name}</span>
            </button>
          ) : (
            <>
              <button className="ghost-button" type="button" onClick={() => setAuthMode("login")}>
                <LogIn size={18} />
                <span>Login</span>
              </button>
              <button className="primary-button small" type="button" onClick={() => setAuthMode("signup")}>
                <UserPlus size={18} />
                <span>Sign up</span>
              </button>
            </>
          )}
        </div>
      </header>

      <section className="booking-hero" aria-label="Find a room">
        <div className="hero-copy">
          <p className="eyebrow">Premium hotel booking</p>
          <h1>Reserve curated rooms, villas, lodges, and work spaces with secure QR check-in.</h1>
        </div>

        <div className="search-panel">
          <label className="search-field">
            <span>Where</span>
            <div>
              <Search size={18} />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search city, landmark, or room" />
            </div>
          </label>

          <div className="guest-picker" aria-label="Choose number of guests">
            <span>Guests</span>
            <div>
              <button type="button" onClick={() => setGuests((value) => Math.max(1, value - 1))} aria-label="Decrease guests"><Minus size={16} /></button>
              <strong>{guests}</strong>
              <button type="button" onClick={() => setGuests((value) => Math.min(16, value + 1))} aria-label="Increase guests"><Plus size={16} /></button>
            </div>
          </div>
        </div>
      </section>

      <nav className="category-bar" aria-label="Room categories">
        {categories.map((item) => {
          const Icon = item.icon;
          return (
            <button className={category === item.label ? "category-button active" : "category-button"} type="button" key={item.label} onClick={() => setCategory(item.label)}>
              <Icon size={18} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <section id="rooms" className="stays-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Rooms and stays</p>
            <h2>{loadingRooms ? "Loading rooms" : `${filteredRooms.length} rooms available`}</h2>
          </div>
        </div>

        {message && <p className="page-message">{message}</p>}

        {loadingRooms ? (
          <div className="loading-state">Loading premium rooms...</div>
        ) : (
          <div className="stays-grid">
            {filteredRooms.map((room) => (
              <article className="stay-card" key={room.id}>
                <button className="stay-image" type="button" onClick={() => openBooking(room)} aria-label={`Book ${room.name}`}>
                  <img src={room.images?.[0] || fallbackImage} alt={`${room.name} near ${room.landmark}`} />
                  <span>{room.category}</span>
                </button>

                <div className="stay-body">
                  <div className="stay-title-row">
                    <h3>{room.name}</h3>
                    <span className="rating"><Star size={15} fill="currentColor" />4.9</span>
                  </div>
                  <p><MapPin size={15} />{room.location} - {room.landmark}</p>
                  <p><Users size={15} />Up to {room.capacity} guests</p>
                  <div className="amenity-row">{room.amenities?.slice(0, 3).map((amenity) => <span key={amenity}>{amenity}</span>)}</div>
                  <div className="price-row">
                    <div>
                      <strong>{formatMoney(room.price)}</strong>
                      <span>per night</span>
                    </div>
                    <button className="primary-button" type="button" onClick={() => openBooking(room)}>Reserve</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {!loadingRooms && !filteredRooms.length && (
          <div className="empty-state">
            <Search size={28} />
            <h3>No rooms match this search</h3>
            <p>Try another category, destination, or guest count.</p>
          </div>
        )}
      </section>

      {authMode && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={authMode === "login" ? "Login" : "Sign up"}>
          <form className="modal" onSubmit={handleAuth}>
            <button className="close-button" type="button" onClick={() => setAuthMode(null)} aria-label="Close"><X size={18} /></button>
            <p className="eyebrow">{authMode === "login" ? "Welcome back" : "Create account"}</p>
            <h2>{authMode === "login" ? "Login to SeifStay" : "Create your SeifStay profile"}</h2>
            {message && <p className="form-message">{message}</p>}
            {authMode === "signup" && (
              <>
                <label>Name<input name="name" placeholder="Your name" required /></label>
                <label>Phone<input name="phone" placeholder="+971..." /></label>
              </>
            )}
            <label>Email<input name="email" type="email" placeholder="you@example.com" required /></label>
            <label>Password<input name="password" type="password" placeholder="At least 8 characters, 1 number" required /></label>
            <button className="primary-button full" type="submit" disabled={authLoading}>{authLoading ? "Please wait..." : authMode === "login" ? "Login" : "Create account"}</button>
          </form>
        </div>
      )}

      {profileOpen && user && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Profile">
          <div className="modal profile-modal">
            <button className="close-button" type="button" onClick={() => setProfileOpen(false)} aria-label="Close"><X size={18} /></button>
            <div className="profile-header">
              <div className="profile-avatar"><UserCircle size={30} /></div>
              <div>
                <p className="eyebrow">Profile</p>
                <h2>{user.name}</h2>
                <span>{user.email}</span>
              </div>
            </div>

            <div className="profile-actions">
              <button className="ghost-button" type="button" onClick={logout}><LogOut size={18} /><span>Log out</span></button>
            </div>

            <section className="profile-section">
              <div className="section-title"><CalendarDays size={19} /><h3>Booking history</h3></div>
              {user.bookings?.length ? (
                <div className="booking-list">
                  {user.bookings.map((item) => (
                    <article className="booking-item" key={item.id}>
                      <div>
                        <strong>{item.roomName}</strong>
                        <span>{new Date(item.checkInDate).toLocaleDateString()} to {new Date(item.checkOutDate).toLocaleDateString()} - {item.guests} guests - {formatMoney(item.totalPrice)}</span>
                        <small>{item.status} - {item.paymentStatus}</small>
                      </div>
                      {item.qrToken ? <img src={item.qrToken} alt={`QR code for ${item.roomName}`} /> : <QrCode size={46} />}
                      <code>{item.bookingId}</code>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="profile-empty"><QrCode size={26} /><p>No bookings yet. Once you reserve a room, your QR code and booking history will appear here.</p></div>
              )}
            </section>

            <form className="profile-section password-form" onSubmit={changePassword}>
              <div className="section-title"><LockKeyhole size={19} /><h3>Change password</h3></div>
              <label>Current password<input name="currentPassword" type="password" required /></label>
              <label>New password<input name="newPassword" type="password" required /></label>
              {message && <p className="form-message">{message}</p>}
              <button className="primary-button full" type="submit">Update password</button>
            </form>
          </div>
        </div>
      )}

      {selectedRoom && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Checkout">
          <div className="modal checkout-modal">
            <button className="close-button" type="button" onClick={() => setSelectedRoom(null)} aria-label="Close"><X size={18} /></button>
            {!booking ? (
              <>
                <p className="eyebrow">Secure booking</p>
                <h2>{selectedRoom.name}</h2>
                <div className="checkout-stay">
                  <img src={selectedRoom.images?.[0] || fallbackImage} alt={selectedRoom.name} />
                  <div>
                    <strong>{selectedRoom.location}</strong>
                    <span>{selectedRoom.category} - up to {selectedRoom.capacity} guests</span>
                    <span>{formatMoney(selectedRoom.price)} per night</span>
                  </div>
                </div>

                {!user ? (
                  <div className="auth-required">
                    <ShieldCheck size={28} />
                    <h3>Login or create an account to reserve</h3>
                    <p>Your reservation is connected to your profile, so login is required before checkout.</p>
                    <div className="choice-grid">
                      <button className="choice active" type="button" onClick={() => setAuthMode("login")}><LogIn size={18} />Login</button>
                      <button className="choice" type="button" onClick={() => setAuthMode("signup")}><UserPlus size={18} />Create account</button>
                    </div>
                  </div>
                ) : (
                  <form className="checkout-form" onSubmit={createBooking}>
                    <div className="account-notice"><ShieldCheck size={20} /><p>Booking will be saved to {user.name}'s profile with QR code access.</p></div>
                    <div className="form-grid">
                      <label>Check-in<input type="date" value={dates.checkInDate} onChange={(event) => setDates((value) => ({ ...value, checkInDate: event.target.value }))} required /></label>
                      <label>Check-out<input type="date" value={dates.checkOutDate} onChange={(event) => setDates((value) => ({ ...value, checkOutDate: event.target.value }))} required /></label>
                    </div>

                    <div className="payment-tabs" aria-label="Payment method">
                      <button className={paymentMethod === "card" ? "active" : ""} type="button" onClick={() => setPaymentMethod("card")}><CreditCard size={18} />Credit card</button>
                      <button className={paymentMethod === "cash" ? "active" : ""} type="button" onClick={() => setPaymentMethod("cash")}><Wallet size={18} />Cash</button>
                    </div>

                    {paymentMethod === "card" ? (
                      <div className="card-payment">
                        <div className="cash-note wide-field"><CreditCard size={20} /><p>Demonstration only: no card is charged. Do not enter real card details.</p></div>
                        <label className="wide-field">Sample card input<input type="text" name="sampleCardInput" placeholder="Enter any sample text" autoComplete="off" required /></label>
                        <button className={paymentType === "deposit" ? "choice active" : "choice"} type="button" onClick={() => setPaymentType("deposit")}>
                          <CreditCard size={18} />30% deposit
                        </button>
                        <button className={paymentType === "full" ? "choice active" : "choice"} type="button" onClick={() => setPaymentType("full")}>
                          <CheckCircle2 size={18} />Full payment
                        </button>
                        <div className="cash-note wide-field"><p>Any sample input is accepted for this demonstration. Payment remains pending.</p></div>
                      </div>
                    ) : (
                      <div className="cash-note"><Wallet size={20} /><p>Cash selected. The booking will be marked pending and payable on arrival.</p></div>
                    )}

                    {message && <p className="form-message">{message}</p>}
                    <div className="summary-row"><span>Total starts at</span><strong>{formatMoney(selectedRoom.price)}</strong></div>
                    <button className="primary-button full" type="submit" disabled={bookingLoading}>{bookingLoading ? "Saving booking..." : "Confirm booking"}</button>
                  </form>
                )}
              </>
            ) : (
              <div className="qr-confirmation">
                <CheckCircle2 size={38} />
                <p className="eyebrow">Booking confirmed</p>
                <h2>Your check-in QR code is ready</h2>
                {booking.qrToken ? <img className="qr-image" src={booking.qrToken} alt="Check-in QR code" /> : <QrCode size={90} />}
                <strong className="booking-code"><QrCode size={18} />{booking.bookingId}</strong>
                <p>This booking is linked to {booking.userName} and ready for QR check-in.</p>
                <p>{booking.paymentType === "arrival" ? "Cash payment is due on arrival." : "Demonstration card input accepted; no real payment was processed."}</p>
                <button className="ghost-button full" type="button" onClick={() => { setSelectedRoom(null); setProfileOpen(true); }}>View in profile</button>
                <button className="primary-button full" type="button" onClick={() => setSelectedRoom(null)}>Done</button>
              </div>
            )}
          </div>
        </div>
      )}

      {adminOpen && token && <AdminDashboard token={token} onClose={() => setAdminOpen(false)} />}
    </main>
  );
}
