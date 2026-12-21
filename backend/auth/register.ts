import { api, APIError } from "encore.dev/api";
import { createHash, randomBytes } from "crypto";
import { db } from "../db";
import { storeToken } from "./auth";

interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
}

interface RegisterResponse {
  token: string;
  user: { id: number; email: string; fullName: string; role: string };
}

function hashPassword(password: string, salt: string): string {
  return createHash("sha256").update(salt + password).digest("hex");
}

// Registers a new user account.
export const register = api<RegisterRequest, RegisterResponse>(
  { expose: true, method: "POST", path: "/auth/register" },
  async ({ email, password, fullName }) => {
    if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      throw APIError.invalidArgument("invalid email address");
    }
    if (password.length < 8) {
      throw APIError.invalidArgument("password must be at least 8 characters");
    }
    if (!fullName.trim()) {
      throw APIError.invalidArgument("full name is required");
    }

    const existing = await db.queryRow`SELECT id FROM users WHERE email = ${email.toLowerCase()}`;
    if (existing) {
      throw APIError.alreadyExists("an account with this email already exists");
    }

    const salt = randomBytes(16).toString("hex");
    const passwordHash = `${salt}:${hashPassword(password, salt)}`;

    const row = await db.queryRow<{ id: number; role: string }>`
      INSERT INTO users (email, password_hash, full_name, role)
      VALUES (${email.toLowerCase()}, ${passwordHash}, ${fullName.trim()}, 'user')
      RETURNING id, role
    `;

    if (!row) throw APIError.internal("failed to create account");

    const token = randomBytes(32).toString("hex");
    storeToken(token, {
      userID: String(row.id),
      email: email.toLowerCase(),
      role: row.role,
      fullName: fullName.trim(),
    });

    return {
      token,
      user: { id: row.id, email: email.toLowerCase(), fullName: fullName.trim(), role: row.role },
    };
  }
);
