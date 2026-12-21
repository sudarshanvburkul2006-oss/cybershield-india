import { api, APIError } from "encore.dev/api";
import { db } from "../db";

interface GetIndicatorRequest {
  id: number;
}

interface GetIndicatorResponse {
  id: number;
  type: string;
  value: string;
  reportCount: number;
  verified: boolean;
  createdAt: string;
  incidents: Array<{ id: number; title: string; status: string }>;
}

// Retrieves a specific indicator and its associated incidents.
export const getIndicator = api<GetIndicatorRequest, GetIndicatorResponse>(
  { expose: true, method: "GET", path: "/graph/indicator/:id" },
  async ({ id }) => {
    const row = await db.queryRow<{
      id: number; indicator_type: string; indicator_value: string; report_count: number; verified: boolean; created_at: Date;
    }>`SELECT * FROM indicators WHERE id = ${id}`;

    if (!row) throw APIError.notFound("Indicator not found");

    const incidents = await db.queryAll<{ id: number; title: string; status: string }>`
      SELECT i.id, i.title, i.status
      FROM incidents i
      JOIN incident_indicators ii ON ii.incident_id = i.id
      WHERE ii.indicator_id = ${id}
      LIMIT 20
    `;

    return {
      id: row.id,
      type: row.indicator_type,
      value: row.indicator_value,
      reportCount: row.report_count,
      verified: row.verified,
      createdAt: row.created_at.toISOString(),
      incidents,
    };
  }
);
