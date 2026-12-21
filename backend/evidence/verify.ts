import { api, APIError } from "encore.dev/api";
import { createHash } from "crypto";
import { db } from "../db";

interface VerifyRequest {
  id: number;
}

interface VerifyResponse {
  id: number;
  originalHash: string;
  currentHash: string;
  isValid: boolean;
  verifiedAt: string;
  filename: string;
}

// Verifies the integrity of an evidence file by comparing SHA-256 hashes.
export const verifyEvidence = api<VerifyRequest, VerifyResponse>(
  { expose: true, method: "GET", path: "/evidence/:id/verify" },
  async ({ id }) => {
    const row = await db.queryRow<{ id: number; sha256_hash: string; file_data: string; filename: string }>`
      SELECT id, sha256_hash, file_data, filename FROM evidence WHERE id = ${id}
    `;

    if (!row) throw APIError.notFound("Evidence not found");

    const currentHash = createHash("sha256").update(row.file_data).digest("hex");
    const isValid = currentHash === row.sha256_hash;

    return {
      id: row.id,
      originalHash: row.sha256_hash,
      currentHash,
      isValid,
      verifiedAt: new Date().toISOString(),
      filename: row.filename,
    };
  }
);
