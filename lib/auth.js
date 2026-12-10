import jwt from "jsonwebtoken";
import User from "@/models/User";

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("Please define JWT_SECRET in .env.local");
  }
  return secret;
}

export function signToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role, email: user.email },
    getJwtSecret(),
    { expiresIn: "7d" }
  );
}

export function requireRole(request, roles = []) {
  const header = request.headers.get("authorization") || "";
  const token = header.replace("Bearer ", "");

  if (!token) {
    return { ok: false, status: 401, message: "Missing authorization token." };
  }

  try {
    const payload = jwt.verify(token, getJwtSecret());
    if (roles.length && !roles.includes(payload.role)) {
      return { ok: false, status: 403, message: "Insufficient permissions." };
    }
    return { ok: true, user: payload };
  } catch {
    return { ok: false, status: 401, message: "Invalid or expired token." };
  }
}

export async function requireAuthenticatedUser(request, roles = []) {
  const auth = requireRole(request, roles);
  if (!auth.ok) return auth;

  const user = await User.findById(auth.user.sub);
  if (!user || user.disabled) {
    return { ok: false, status: 403, message: "This account is disabled or unavailable." };
  }

  if (roles.length && !roles.includes(user.role)) {
    return { ok: false, status: 403, message: "Insufficient permissions." };
  }

  return { ok: true, auth: auth.user, user };
}
