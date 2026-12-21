import { api, APIError } from "encore.dev/api";
import { randomBytes } from "crypto";
import { db } from "../db";

interface GenerateReportRequest {
  incidentId: number;
  userId: string;
}

interface ReportData {
  caseId: string;
  incident: Record<string, unknown>;
  evidence: unknown[];
  indicators: unknown[];
  timeline: unknown[];
  recommendations: string[];
}

interface GenerateReportResponse {
  reportId: string;
  incidentId: number;
  generatedAt: string;
  reportData: ReportData;
}

// Generates a comprehensive forensic report for a cyber fraud incident.
export const generateReport = api<GenerateReportRequest, GenerateReportResponse>(
  { expose: true, method: "POST", path: "/reports/generate" },
  async ({ incidentId, userId: _ }) => {
    const incident = await db.queryRow<Record<string, unknown>>`
      SELECT * FROM incidents WHERE id = ${incidentId}
    `;
    if (!incident) throw APIError.notFound("Incident not found");

    const evidence = await db.queryAll<Record<string, unknown>>`
      SELECT id, filename, original_filename, mime_type, file_size, sha256_hash, uploaded_at, extracted_indicators
      FROM evidence WHERE incident_id = ${incidentId}
    `;

    const indicators = await db.queryAll<Record<string, unknown>>`
      SELECT ind.id, ind.indicator_type, ind.indicator_value, ind.report_count, ind.verified
      FROM indicators ind
      JOIN incident_indicators ii ON ii.indicator_id = ind.id
      WHERE ii.incident_id = ${incidentId}
    `;

    const reportId = randomBytes(8).toString("hex").toUpperCase();
    const caseId = `CS-${new Date().getFullYear()}-${reportId}`;
    const generatedAt = new Date().toISOString();

    const timeline = [
      { timestamp: incident.created_at, event: "Incident reported by victim" },
      ...evidence.map(e => ({ timestamp: e.uploaded_at, event: `Evidence uploaded: ${e.original_filename}` })),
      { timestamp: generatedAt, event: "Official report generated" },
    ];

    const recommendations = [
      "Immediately contact your bank to freeze transactions and dispute unauthorized charges.",
      "File a complaint at cybercrime.gov.in and obtain acknowledgement number.",
      "Call the National Cyber Crime Helpline: 1930.",
      "File an FIR at your nearest police station with this case report.",
      "Change all passwords and enable two-factor authentication on all accounts.",
      "Do not engage further with the scammer or pay any additional amounts.",
      "Preserve all evidence (screenshots, call logs, transaction receipts) for investigation.",
    ];

    return {
      reportId,
      incidentId,
      generatedAt,
      reportData: { caseId, incident, evidence, indicators, timeline, recommendations },
    };
  }
);
