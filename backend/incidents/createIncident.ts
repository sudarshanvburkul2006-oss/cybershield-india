import { api } from "encore.dev/api";
import { db } from "../db";

interface CreateIncidentRequest {
  userId: string;
  title: string;
  description?: string;
  incidentDate?: string;
  financialLoss?: number;
  paymentMethod?: string;
  transactionRef?: string;
  bankName?: string;
  suspiciousPhone?: string;
  suspiciousUpi?: string;
  suspiciousUrl?: string;
}

interface CreateIncidentResponse {
  id: number;
  title: string;
  status: string;
  createdAt: string;
}

async function upsertIndicator(type: string, value: string): Promise<number | null> {
  if (!value?.trim()) return null;
  try {
    const existing = await db.queryRow<{ id: number }>`
      SELECT id FROM indicators WHERE indicator_type = ${type} AND indicator_value = ${value}
    `;
    if (existing) {
      await db.exec`UPDATE indicators SET report_count = report_count + 1 WHERE id = ${existing.id}`;
      return existing.id;
    }
    const row = await db.queryRow<{ id: number }>`
      INSERT INTO indicators (indicator_type, indicator_value) VALUES (${type}, ${value}) RETURNING id
    `;
    return row?.id ?? null;
  } catch {
    return null;
  }
}

// Creates a new cyber fraud incident report.
export const createIncident = api<CreateIncidentRequest, CreateIncidentResponse>(
  { expose: true, method: "POST", path: "/incidents" },
  async (req) => {
    const row = await db.queryRow<{ id: number; created_at: Date }>`
      INSERT INTO incidents (user_id, title, description, incident_date, financial_loss, payment_method, transaction_ref, bank_name, suspicious_phone, suspicious_upi, suspicious_url)
      VALUES (
        ${req.userId}, ${req.title}, ${req.description ?? null},
        ${req.incidentDate ? new Date(req.incidentDate) : null},
        ${req.financialLoss ?? 0}, ${req.paymentMethod ?? null},
        ${req.transactionRef ?? null}, ${req.bankName ?? null},
        ${req.suspiciousPhone ?? null}, ${req.suspiciousUpi ?? null}, ${req.suspiciousUrl ?? null}
      )
      RETURNING id, created_at
    `;

    if (!row) throw new Error("Failed to create incident");

    const indicators: { type: string; value: string }[] = [
      { type: "phone", value: req.suspiciousPhone ?? "" },
      { type: "upi", value: req.suspiciousUpi ?? "" },
      { type: "url", value: req.suspiciousUrl ?? "" },
    ];

    for (const ind of indicators) {
      if (ind.value) {
        const indicatorId = await upsertIndicator(ind.type, ind.value);
        if (indicatorId) {
          try {
            await db.exec`
              INSERT INTO incident_indicators (incident_id, indicator_id)
              VALUES (${row.id}, ${indicatorId})
              ON CONFLICT DO NOTHING
            `;
          } catch {}
        }
      }
    }

    return { id: row.id, title: req.title, status: "open", createdAt: row.created_at.toISOString() };
  }
);
