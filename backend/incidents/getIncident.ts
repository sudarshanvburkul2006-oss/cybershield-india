import { api, APIError } from "encore.dev/api";
import { db } from "../db";

interface GetIncidentRequest {
  id: number;
}

interface GetIncidentResponse {
  id: number;
  title: string;
  description: string;
  incidentDate: string;
  financialLoss: number;
  paymentMethod: string;
  transactionRef: string;
  bankName: string;
  suspiciousPhone: string;
  suspiciousUpi: string;
  suspiciousUrl: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

// Retrieves the full details of a specific incident.
export const getIncident = api<GetIncidentRequest, GetIncidentResponse>(
  { expose: true, method: "GET", path: "/incidents/:id" },
  async ({ id }) => {
    const row = await db.queryRow<{
      id: number; title: string; description: string | null; incident_date: Date | null;
      financial_loss: number; payment_method: string | null; transaction_ref: string | null;
      bank_name: string | null; suspicious_phone: string | null; suspicious_upi: string | null;
      suspicious_url: string | null; status: string; created_at: Date; updated_at: Date;
    }>`
      SELECT * FROM incidents WHERE id = ${id}
    `;

    if (!row) throw APIError.notFound("Incident not found");

    return {
      id: row.id,
      title: row.title,
      description: row.description ?? "",
      incidentDate: row.incident_date?.toISOString() ?? "",
      financialLoss: row.financial_loss,
      paymentMethod: row.payment_method ?? "",
      transactionRef: row.transaction_ref ?? "",
      bankName: row.bank_name ?? "",
      suspiciousPhone: row.suspicious_phone ?? "",
      suspiciousUpi: row.suspicious_upi ?? "",
      suspiciousUrl: row.suspicious_url ?? "",
      status: row.status,
      createdAt: row.created_at.toISOString(),
      updatedAt: row.updated_at.toISOString(),
    };
  }
);
