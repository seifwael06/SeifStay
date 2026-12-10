export function serializeUser(user) {
  if (!user) return null;

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone || "",
    disabled: Boolean(user.disabled),
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    bookings: (user.bookings || []).map((booking) => serializeBooking(booking))
  };
}

export function serializeRoom(room) {
  if (!room) return null;

  return {
    id: room._id.toString(),
    code: room.code,
    name: room.name,
    description: room.description,
    category: room.category || room.type,
    location: room.location || "",
    landmark: room.landmark || "",
    price: room.price ?? room.rate,
    capacity: room.capacity,
    images: room.images || [],
    amenities: room.amenities || [],
    availability: room.availability !== false,
    status: room.status,
    createdAt: room.createdAt,
    updatedAt: room.updatedAt
  };
}

export function serializeBooking(booking) {
  if (!booking) return null;

  const room = booking.roomId && typeof booking.roomId === "object" ? serializeRoom(booking.roomId) : null;
  const user = booking.userId && typeof booking.userId === "object" ? {
    id: booking.userId._id.toString(),
    name: booking.userId.name,
    email: booking.userId.email,
    role: booking.userId.role
  } : null;

  return {
    id: booking._id.toString(),
    bookingId: booking.bookingId || booking.reference,
    userId: user?.id || booking.userId?.toString?.() || booking.guest?.toString?.(),
    userName: booking.userName,
    userEmail: booking.userEmail,
    user,
    roomId: room?.id || booking.roomId?.toString?.() || booking.room?.toString?.(),
    roomName: booking.roomName,
    room,
    checkInDate: booking.checkInDate || booking.checkIn,
    checkOutDate: booking.checkOutDate || booking.checkOut,
    guests: booking.guests,
    status: booking.status,
    paymentStatus: booking.paymentStatus,
    paymentType: booking.paymentType || "deposit",
    depositAmount: booking.depositAmount || 0,
    amountPaid: booking.amountPaid || 0,
    totalPrice: booking.totalPrice || 0,
    qrToken: booking.qrToken,
    notes: booking.notes || "",
    createdAt: booking.createdAt,
    updatedAt: booking.updatedAt
  };
}
