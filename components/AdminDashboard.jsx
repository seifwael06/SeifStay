"use client";

import { BarChart3, BedDouble, CalendarDays, ClipboardList, Edit3, Image, LayoutDashboard, Trash2, UserRoundCog, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

function money(value) {
  return `$${Number(value || 0).toLocaleString()}`;
}

export default function AdminDashboard({ token, onClose }) {
  const [activeTab, setActiveTab] = useState("overview");
  const [summary, setSummary] = useState(null);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [editingRoom, setEditingRoom] = useState(null);
  const [editingBooking, setEditingBooking] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const headers = useMemo(() => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`
  }), [token]);

  async function request(path, options = {}) {
    const response = await fetch(path, {
      ...options,
      headers: { ...headers, ...(options.headers || {}) }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || "Request failed.");
    return data;
  }

  async function loadAdminData() {
    setLoading(true);
    setMessage("");
    try {
      const [summaryData, usersData, bookingsData, roomsData] = await Promise.all([
        request("/api/admin/summary"),
        request("/api/admin/users"),
        request("/api/admin/bookings"),
        request("/api/rooms")
      ]);
      setSummary(summaryData);
      setUsers(usersData.users || []);
      setBookings(bookingsData.bookings || []);
      setRooms(roomsData.rooms || []);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAdminData();
  }, []);

  async function toggleUser(user) {
    try {
      await request(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        body: JSON.stringify({ disabled: !user.disabled })
      });
      await loadAdminData();
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function deleteBooking(booking) {
    try {
      await request(`/api/admin/bookings/${booking.id}`, { method: "DELETE" });
      await loadAdminData();
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function saveBooking(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await request(`/api/admin/bookings/${editingBooking.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          checkInDate: form.get("checkInDate"),
          checkOutDate: form.get("checkOutDate"),
          guests: Number(form.get("guests")),
          status: form.get("status"),
          paymentStatus: form.get("paymentStatus"),
          notes: form.get("notes")
        })
      });
      setEditingBooking(null);
      await loadAdminData();
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function saveRoom(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await request(`/api/admin/rooms/${editingRoom.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: form.get("name"),
          description: form.get("description"),
          category: form.get("category"),
          location: form.get("location"),
          landmark: form.get("landmark"),
          price: Number(form.get("price")),
          capacity: Number(form.get("capacity")),
          images: String(form.get("image") || "").trim() ? [String(form.get("image")).trim()] : editingRoom.images,
          availability: form.get("availability") === "on",
          status: form.get("status")
        })
      });
      setEditingRoom(null);
      await loadAdminData();
    } catch (error) {
      setMessage(error.message);
    }
  }

  const calendarBookings = bookings
    .filter((booking) => booking.status !== "cancelled")
    .slice()
    .sort((a, b) => new Date(a.checkInDate) - new Date(b.checkInDate));

  const roomStatus = rooms.reduce((groups, room) => {
    const key = room.status || "available";
    return { ...groups, [key]: [...(groups[key] || []), room] };
  }, {});

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Admin dashboard">
      <section className="modal admin-modal">
        <button className="close-button" type="button" onClick={onClose} aria-label="Close">x</button>
        <p className="eyebrow">Admin dashboard</p>
        <h2>SeifStay operations</h2>

        {message && <p className="form-message">{message}</p>}
        {loading ? (
          <div className="loading-state">Loading admin data...</div>
        ) : (
          <>
            <nav className="admin-tabs" aria-label="Admin sections">
              {[
                ["overview", LayoutDashboard, "Overview"],
                ["calendar", CalendarDays, "Calendar"],
                ["users", Users, "Users"],
                ["bookings", ClipboardList, "Bookings"],
                ["rooms", BedDouble, "Cabins"],
                ["status", BarChart3, "Room status"]
              ].map(([id, Icon, label]) => (
                <button className={activeTab === id ? "active" : ""} key={id} type="button" onClick={() => setActiveTab(id)}>
                  <Icon size={17} />
                  {label}
                </button>
              ))}
            </nav>

            {activeTab === "overview" && summary && (
              <div className="admin-overview">
                <div className="metric-card"><span>Total users</span><strong>{summary.totals.users}</strong></div>
                <div className="metric-card"><span>Total rooms</span><strong>{summary.totals.rooms}</strong></div>
                <div className="metric-card"><span>Total bookings</span><strong>{summary.totals.bookings}</strong></div>
                <div className="metric-card"><span>Revenue</span><strong>{money(summary.totals.revenue)}</strong></div>

                <section className="admin-panel">
                  <h3>Room occupancy</h3>
                  <div className="occupancy-grid">
                    {Object.entries(summary.occupancy || {}).map(([status, count]) => (
                      <span key={status}>{status}: <strong>{count}</strong></span>
                    ))}
                  </div>
                </section>

                <section className="admin-panel">
                  <h3>Recent bookings</h3>
                  <div className="admin-list">
                    {summary.recentBookings.map((booking) => (
                      <p key={booking.id}>{booking.bookingId} - {booking.userName} - {booking.roomName} - {money(booking.totalPrice)}</p>
                    ))}
                  </div>
                </section>

                <section className="admin-panel">
                  <h3>Recent users</h3>
                  <div className="admin-list">
                    {summary.recentUsers.map((user) => (
                      <p key={user.id}>{user.name} - {user.email}</p>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {activeTab === "users" && (
              <div className="table-list">
                {users.map((user) => (
                  <article className="table-row" key={user.id}>
                    <UserRoundCog size={20} />
                    <div>
                      <strong>{user.name}</strong>
                      <span>{user.email} - {user.role} - {user.bookings?.length || 0} bookings</span>
                    </div>
                    <button className="ghost-button" type="button" onClick={() => toggleUser(user)}>
                      {user.disabled ? "Enable" : "Disable"}
                    </button>
                  </article>
                ))}
              </div>
            )}

            {activeTab === "calendar" && (
              <div className="calendar-board">
                {calendarBookings.map((booking) => (
                  <article className="calendar-item" key={booking.id}>
                    <div className="calendar-date">
                      <strong>{new Date(booking.checkInDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</strong>
                      <span>{new Date(booking.checkOutDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
                    </div>
                    <div>
                      <h3>{booking.roomName}</h3>
                      <p>{booking.userName} - {booking.guests} guests - {booking.status} - {booking.paymentStatus}</p>
                    </div>
                    <button className="ghost-button" type="button" onClick={() => setEditingBooking(booking)}>
                      <Edit3 size={16} />
                      Edit
                    </button>
                  </article>
                ))}
              </div>
            )}

            {activeTab === "bookings" && (
              <div className="table-list">
                {bookings.map((booking) => (
                  <article className="table-row" key={booking.id}>
                    <CalendarDays size={20} />
                    <div>
                      <strong>{booking.bookingId} - {booking.roomName}</strong>
                      <span>{booking.userName} ({booking.userEmail}) - {booking.status} - {booking.paymentStatus} - {money(booking.totalPrice)}</span>
                    </div>
                    <button className="ghost-button" type="button" onClick={() => setEditingBooking(booking)}>
                      <Edit3 size={16} />
                      Edit
                    </button>
                    <button className="danger-button" type="button" onClick={() => deleteBooking(booking)}>
                      <Trash2 size={16} />
                      Delete
                    </button>
                  </article>
                ))}
              </div>
            )}

            {activeTab === "rooms" && (
              <div className="table-list">
                {rooms.map((room) => (
                  <article className="table-row" key={room.id}>
                    <BedDouble size={20} />
                    <div>
                      <strong>{room.name}</strong>
                      <span>{room.category} - {room.location} - {money(room.price)} - {room.status} - {room.availability ? "bookable" : "hidden"}</span>
                    </div>
                    <button className="ghost-button" type="button" onClick={() => setEditingRoom(room)}>
                      <Edit3 size={16} />
                      Edit
                    </button>
                  </article>
                ))}
              </div>
            )}

            {activeTab === "status" && (
              <div className="status-board">
                {["available", "occupied", "cleaning", "maintenance"].map((status) => (
                  <section className="status-column" key={status}>
                    <h3>{status}</h3>
                    {(roomStatus[status] || []).map((room) => (
                      <article key={room.id}>
                        <strong>{room.name}</strong>
                        <span>{room.code} - {room.availability ? "bookable" : "not bookable"}</span>
                      </article>
                    ))}
                  </section>
                ))}
              </div>
            )}
          </>
        )}

        {editingBooking && (
          <form className="room-edit-form" onSubmit={saveBooking}>
            <h3>Edit booking</h3>
            <label>Check-in<input name="checkInDate" type="date" defaultValue={String(editingBooking.checkInDate).slice(0, 10)} required /></label>
            <label>Check-out<input name="checkOutDate" type="date" defaultValue={String(editingBooking.checkOutDate).slice(0, 10)} required /></label>
            <label>Guests<input name="guests" type="number" min="1" defaultValue={editingBooking.guests} required /></label>
            <label>Status
              <select name="status" defaultValue={editingBooking.status}>
                <option value="reserved">reserved</option>
                <option value="checked-in">checked-in</option>
                <option value="checked-out">checked-out</option>
                <option value="cancelled">cancelled</option>
              </select>
            </label>
            <label>Payment
              <select name="paymentStatus" defaultValue={editingBooking.paymentStatus}>
                <option value="pending">pending</option>
                <option value="deposit">deposit</option>
                <option value="paid">paid</option>
                <option value="refunded">refunded</option>
              </select>
            </label>
            <label className="wide-field">Notes<input name="notes" defaultValue={editingBooking.notes || ""} /></label>
            <button className="ghost-button full" type="button" onClick={() => setEditingBooking(null)}>Cancel</button>
            <button className="primary-button full" type="submit">Save booking</button>
          </form>
        )}

        {editingRoom && (
          <form className="room-edit-form" onSubmit={saveRoom}>
            <h3>Edit room</h3>
            <label>Name<input name="name" defaultValue={editingRoom.name} required /></label>
            <label>Category<input name="category" defaultValue={editingRoom.category} required /></label>
            <label>Location<input name="location" defaultValue={editingRoom.location} required /></label>
            <label>Landmark<input name="landmark" defaultValue={editingRoom.landmark} required /></label>
            <label>Description<input name="description" defaultValue={editingRoom.description} required /></label>
            <label>Picture URL<span className="input-icon"><Image size={16} /><input name="image" defaultValue={editingRoom.images?.[0] || ""} /></span></label>
            <label>Price<input name="price" type="number" min="0" defaultValue={editingRoom.price} required /></label>
            <label>Capacity<input name="capacity" type="number" min="1" defaultValue={editingRoom.capacity} required /></label>
            <label>Status
              <select name="status" defaultValue={editingRoom.status}>
                <option value="available">available</option>
                <option value="occupied">occupied</option>
                <option value="cleaning">cleaning</option>
                <option value="maintenance">maintenance</option>
              </select>
            </label>
            <label className="checkbox-label"><input name="availability" type="checkbox" defaultChecked={editingRoom.availability} /> Available for booking</label>
            <button className="ghost-button full" type="button" onClick={() => setEditingRoom(null)}>Cancel</button>
            <button className="primary-button full" type="submit">Save room</button>
          </form>
        )}
      </section>
    </div>
  );
}
