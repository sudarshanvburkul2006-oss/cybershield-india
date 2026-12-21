import { api, APIError } from "encore.dev/api";
import { db } from "../db";

interface GetEvidenceRequest {
  id: number;
}

interface GetEvidenceResponse {
  id: number;
  filename: string;
  originalFilename: string;
  mimeType: string;
  fileSize: number;
  sha256Hash: string;
  uploadedAt: string;
  extractedText: string;
  extractedIndicators: unknown[];
  incidentId: number | null;
}

// Retrieves a specific evidence record by ID.
export const getEvidence = api<GetEvidenceRequest, GetEvidenceResponse>(
  { expose: true, method: "GET", path: "/evidence/:id" },
  async ({ id }) => {
    const row = await db.queryRow<{
      id: number; filename: string; original_filename: string; mime_type: string;
      file_size: number; sha256_hash: string; uploaded_at: Date;
      extracted_text: string | null; extracted_indicators: unknown; incident_id: number | null;
    }>`
      SELECT id, filename, original_filename, mime_type, file_size, sha256_hash, uploaded_at, extracted_text, extracted_indicators, incident_id
      FROM evidence WHERE id = ${id}
    `;

    if (!row) throw APIError.notFound("Evidence not found");

    return {
      id: row.id,
      filename: row.filename,
      originalFilename: row.original_filename,
      mimeType: row.mime_type,
      fileSize: row.file_size,
      sha256Hash: row.sha256_hash,
      uploadedAt: row.uploaded_at.toISOString(),
      extractedText: row.extracted_text ?? "",
      extractedIndicators: (row.extracted_indicators as unknown[]) ?? [],
      incidentId: row.incident_id,
    };
  }
);
