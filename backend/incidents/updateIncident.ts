import { api, APIError } from "encore.dev/api";
import { db } from "../db";

interface UpdateIncidentRequest {
  id: number;
  status?: string;
  description?: string;
  financialLoss?: number;
}

interface UpdateIncidentResponse {
  id: number;
  status: string;
  updatedAt: string;
}

// Updates the status or details of an existing incident.
export const updateIncident = api<UpdateIncidentRequest, UpdateIncidentResponse>(
  { expose: true, method: "PATCH", path: "/incidents/:id" },
  async ({ id, status, description, financialLoss }) => {
    const existing = await db.queryRow<{ status: string; description: string | null; financial_loss: number }>`
      SELECT status, description, financial_loss FROM incidents WHERE id = ${id}
    `;
    if (!existing) throw APIError.notFound("Incident not found");

    const newStatus = status ?? existing.status;
    const newDescription = description ?? existing.description;
    const newFinancialLoss = financialLoss ?? existing.financial_loss;

    const row = await db.queryRow<{ id: number; status: string; updated_at: Date }>`
      UPDATE incidents
      SET status = ${newStatus}, description = ${newDescription}, financial_loss = ${newFinancialLoss}, updated_at = NOW()
      WHERE id = ${id}
      RETURNING id, status, updated_at
    `;

    if (!row) throw APIError.internal("Failed to update incident");

    return { id: row.id, status: row.status, updatedAt: row.updated_at.toISOString() };
  }
);
