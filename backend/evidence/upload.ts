import { api } from "encore.dev/api";
import { createHash } from "crypto";
import { db } from "../db";

interface UploadRequest {
  filename: string;
  mimeType: string;
  fileData: string;
  incidentId?: number;
  userId: string;
}

interface UploadResponse {
  id: number;
  sha256Hash: string;
  filename: string;
  uploadedAt: string;
  extractedIndicators: unknown[];
}

function extractIndicatorsFromContent(content: string): unknown[] {
  const indicators: { type: string; value: string }[] = [];
  const phones = content.match(/(?:\+91|0)?[6-9]\d{9}/g) ?? [];
  const upis = content.match(/[\w.\-]+@(?:okaxis|oksbi|okicici|okhdfcbank|ybl|ibl|paytm|apl|upi)/gi) ?? [];
  const urls = content.match(/https?:\/\/[^\s]+/gi) ?? [];
  phones.forEach(p => indicators.push({ type: "phone", value: p }));
  upis.forEach(u => indicators.push({ type: "upi", value: u }));
  urls.forEach(u => indicators.push({ type: "url", value: u }));
  return indicators;
}

// Uploads a file as evidence and calculates its SHA-256 integrity hash.
export const uploadEvidence = api<UploadRequest, UploadResponse>(
  { expose: true, method: "POST", path: "/evidence/upload" },
  async ({ filename, mimeType, fileData, incidentId, userId }) => {
    const sha256Hash = createHash("sha256").update(fileData).digest("hex");
    const fileSize = Buffer.byteLength(fileData, "utf8");
    const extractedIndicators = extractIndicatorsFromContent(fileData);
    const safeFilename = `${Date.now()}_${filename.replace(/[^a-zA-Z0-9._-]/g, "_")}`;

    const row = await db.queryRow<{ id: number; uploaded_at: Date }>`
      INSERT INTO evidence (incident_id, user_id, filename, original_filename, mime_type, file_size, sha256_hash, file_data, extracted_indicators)
      VALUES (${incidentId ?? null}, ${userId}, ${safeFilename}, ${filename}, ${mimeType}, ${fileSize}, ${sha256Hash}, ${fileData}, ${JSON.stringify(extractedIndicators)})
      RETURNING id, uploaded_at
    `;

    if (!row) throw new Error("Failed to store evidence");

    return {
      id: row.id,
      sha256Hash,
      filename: safeFilename,
      uploadedAt: row.uploaded_at.toISOString(),
      extractedIndicators,
    };
  }
);
