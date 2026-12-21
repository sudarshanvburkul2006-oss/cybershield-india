import { api } from "encore.dev/api";
import { Query } from "encore.dev/api";
import { db } from "../db";

interface HistoryItem {
  id: number;
  detectionType: string;
  riskScore: number;
  riskLevel: string;
  inputText: string;
  explanation: string;
  createdAt: string;
}

interface HistoryRequest {
  userId?: Query<string>;
  limit?: Query<number>;
}

interface HistoryResponse {
  history: HistoryItem[];
}

// Retrieves detection history, optionally filtered by user.
export const getHistory = api<HistoryRequest, HistoryResponse>(
  { expose: true, method: "GET", path: "/detection/history" },
  async ({ userId, limit }) => {
    const maxRows = limit ?? 50;
    const rows = await db.queryAll<{
      id: number; detection_type: string; risk_score: number; risk_level: string;
      input_text: string; explanation: string; created_at: Date;
    }>`
      SELECT id, detection_type, risk_score, risk_level, input_text, explanation, created_at
      FROM detection_history
      WHERE (${userId ?? null} IS NULL OR user_id = ${userId ?? null})
      ORDER BY created_at DESC
      LIMIT ${maxRows}
    `;

    return {
      history: rows.map(r => ({
        id: r.id,
        detectionType: r.detection_type,
        riskScore: r.risk_score,
        riskLevel: r.risk_level,
        inputText: r.input_text ?? "",
        explanation: r.explanation ?? "",
        createdAt: r.created_at.toISOString(),
      })),
    };
  }
);
