import { api } from "encore.dev/api";
import { Query } from "encore.dev/api";
import { db } from "../db";

interface ListEvidenceRequest {
  userId?: Query<string>;
  incidentId?: Query<number>;
}

interface EvidenceSummary {
  id: number;
  filename: string;
  sha256Hash: string;
  uploadedAt: string;
  incidentId: number | null;
  mimeType: string;
  fileSize: number;
}

interface ListEvidenceResponse {
  evidence: EvidenceSummary[];
}

// Lists evidence records, optionally filtered by user or incident.
export const listEvidence = api<ListEvidenceRequest, ListEvidenceResponse>(
  { expose: true, method: "GET", path: "/evidence" },
  async ({ userId, incidentId }) => {
    const rows = await db.queryAll<{
      id: number; filename: string; sha256_hash: string; uploaded_at: Date;
      incident_id: number | null; mime_type: string; file_size: number;
    }>`
      SELECT id, filename, sha256_hash, uploaded_at, incident_id, mime_type, file_size
      FROM evidence
      WHERE (${userId ?? null} IS NULL OR user_id = ${userId ?? null})
        AND (${incidentId ?? null} IS NULL OR incident_id = ${incidentId ?? null})
      ORDER BY uploaded_at DESC
    `;

    return {
      evidence: rows.map(r => ({
        id: r.id,
        filename: r.filename,
        sha256Hash: r.sha256_hash,
        uploadedAt: r.uploaded_at.toISOString(),
        incidentId: r.incident_id,
        mimeType: r.mime_type,
        fileSize: r.file_size,
      })),
    };
  }
);
