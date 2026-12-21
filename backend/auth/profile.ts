import { api } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import { db } from "../db";

interface ProfileResponse {
  id: number;
  email: string;
  fullName: string;
  role: string;
  createdAt: string;
}

// Returns the authenticated user's profile.
export const profile = api<void, ProfileResponse>(
  { expose: true, method: "GET", path: "/auth/profile", auth: true },
  async () => {
    const auth = getAuthData()!;
    const row = await db.queryRow<{ id: number; email: string; full_name: string; role: string; created_at: Date }>`
      SELECT id, email, full_name, role, created_at FROM users WHERE id = ${parseInt(auth.userID)}
    `;
    if (!row) throw new Error("user not found");
    return {
      id: row.id,
      email: row.email,
      fullName: row.full_name,
      role: row.role,
      createdAt: row.created_at.toISOString(),
    };
  }
);
