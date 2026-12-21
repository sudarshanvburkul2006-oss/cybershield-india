import { api } from "encore.dev/api";
import { db } from "../db";

interface DetectionStats {
  messages: number;
  urls: number;
  images: number;
}

interface AdminDashboardResponse {
  totalUsers: number;
  totalIncidents: number;
  totalEvidence: number;
  totalDetections: number;
  recentIncidents: unknown[];
  topRiskyIndicators: unknown[];
  detectionStats: DetectionStats;
}

// Returns comprehensive admin dashboard statistics for platform monitoring.
export const getDashboard = api<void, AdminDashboardResponse>(
  { expose: true, method: "GET", path: "/admin/dashboard" },
  async () => {
    const counts = await db.queryRow<{
      total_incidents: number; total_evidence: number; total_detections: number;
    }>`
      SELECT
        (SELECT COUNT(*) FROM incidents)::int AS total_incidents,
        (SELECT COUNT(*) FROM evidence)::int AS total_evidence,
        (SELECT COUNT(*) FROM detection_history)::int AS total_detections
    `;

    const recentIncidents = await db.queryAll<{
      id: number; title: string; status: string; financial_loss: number; created_at: Date;
    }>`
      SELECT id, title, status, financial_loss, created_at
      FROM incidents ORDER BY created_at DESC LIMIT 10
    `;

    const topRiskyIndicators = await db.queryAll<{
      indicator_type: string; indicator_value: string; report_count: number; verified: boolean;
    }>`
      SELECT indicator_type, indicator_value, report_count, verified
      FROM indicators ORDER BY report_count DESC LIMIT 10
    `;

    const msgCount = await db.queryRow<{ cnt: number }>`
      SELECT COUNT(*)::int AS cnt FROM detection_history WHERE detection_type = 'message'
    `;
    const urlCount = await db.queryRow<{ cnt: number }>`
      SELECT COUNT(*)::int AS cnt FROM detection_history WHERE detection_type = 'url'
    `;
    const imgCount = await db.queryRow<{ cnt: number }>`
      SELECT COUNT(*)::int AS cnt FROM detection_history WHERE detection_type = 'image'
    `;

    return {
      totalUsers: 0,
      totalIncidents: counts?.total_incidents ?? 0,
      totalEvidence: counts?.total_evidence ?? 0,
      totalDetections: counts?.total_detections ?? 0,
      recentIncidents,
      topRiskyIndicators,
      detectionStats: {
        messages: msgCount?.cnt ?? 0,
        urls: urlCount?.cnt ?? 0,
        images: imgCount?.cnt ?? 0,
      },
    };
  }
);
