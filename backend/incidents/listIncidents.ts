import { api } from "encore.dev/api";
import { Query } from "encore.dev/api";
import { db } from "../db";

interface ListIncidentsRequest {
  userId?: Query<string>;
  status?: Query<string>;
  limit?: Query<number>;
}

interface IncidentSummary {
  id: number;
  title: string;
  status: string;
  financialLoss: number;
  createdAt: string;
  suspiciousPhone: string;
  suspiciousUpi: string;
}

interface ListIncidentsResponse {
  incidents: IncidentSummary[];
}

// Lists all incidents, optionally filtered by user and status.
export const listIncidents = api<ListIncidentsRequest, ListIncidentsResponse>(
  { expose: true, method: "GET", path: "/incidents" },
  async ({ userId, status, limit }) => {
    const maxRows = limit ?? 100;
    const rows = await db.queryAll<{
      id: number; title: string; status: string; financial_loss: number;
      created_at: Date; suspicious_phone: string | null; suspicious_upi: string | null;
    }>`
      SELECT id, title, status, financial_loss, created_at, suspicious_phone, suspicious_upi
      FROM incidents
      WHERE (${userId ?? null} IS NULL OR user_id = ${userId ?? null})
        AND (${status ?? null} IS NULL OR status = ${status ?? null})
      ORDER BY created_at DESC
      LIMIT ${maxRows}
    `;

    return {
      incidents: rows.map(r => ({
        id: r.id,
        title: r.title,
        status: r.status,
        financialLoss: r.financial_loss,
        createdAt: r.created_at.toISOString(),
        suspiciousPhone: r.suspicious_phone ?? "",
        suspiciousUpi: r.suspicious_upi ?? "",
      })),
    };
  }
);
