import { api, APIError } from "encore.dev/api";
import { createHash, randomBytes } from "crypto";
import { db } from "../db";
import { storeToken } from "./auth";

interface LoginRequest {
  email: string;
  password: string;
}

interface LoginResponse {
  token: string;
  user: { id: number; email: string; fullName: string; role: string };
}

function hashPassword(password: string, salt: string): string {
  return createHash("sha256").update(salt + password).digest("hex");
}

// Authenticates a user and returns a session token.
export const login = api<LoginRequest, LoginResponse>(
  { expose: true, method: "POST", path: "/auth/login" },
  async ({ email, password }) => {
    const row = await db.queryRow<{ id: number; email: string; full_name: string; password_hash: string; role: string }>`
      SELECT id, email, full_name, password_hash, role FROM users WHERE email = ${email.toLowerCase()}
    `;

    if (!row) {
      throw APIError.unauthenticated("invalid email or password");
    }

    const [salt, storedHash] = row.password_hash.split(":");
    const computedHash = hashPassword(password, salt);
    if (computedHash !== storedHash) {
      throw APIError.unauthenticated("invalid email or password");
    }

    const token = randomBytes(32).toString("hex");
    storeToken(token, {
      userID: String(row.id),
      email: row.email,
      role: row.role,
      fullName: row.full_name,
    });

    return {
      token,
      user: { id: row.id, email: row.email, fullName: row.full_name, role: row.role },
    };
  }
);
