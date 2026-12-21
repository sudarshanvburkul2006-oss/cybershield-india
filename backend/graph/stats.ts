import { api } from "encore.dev/api";
import { db } from "../db";

interface StatsResponse {
  totalIndicators: number;
  totalIncidents: number;
  totalEvidence: number;
  totalDetections: number;
  topIndicators: Array<{ type: string; value: string; reportCount: number }>;
  recentActivity: Array<{ type: string; description: string; createdAt: string }>;
}

// Returns overall platform statistics and recent activity.
export const getStats = api<void, StatsResponse>(
  { expose: true, method: "GET", path: "/graph/stats" },
  async () => {
    const counts = await db.queryRow<{
      total_indicators: number; total_incidents: number; total_evidence: number; total_detections: number;
    }>`
      SELECT
        (SELECT COUNT(*) FROM indicators)::int AS total_indicators,
        (SELECT COUNT(*) FROM incidents)::int AS total_incidents,
        (SELECT COUNT(*) FROM evidence)::int AS total_evidence,
        (SELECT COUNT(*) FROM detection_history)::int AS total_detections
    `;

    const topIndicators = await db.queryAll<{ indicator_type: string; indicator_value: string; report_count: number }>`
      SELECT indicator_type, indicator_value, report_count
      FROM indicators ORDER BY report_count DESC LIMIT 10
    `;

    const recentIncidents = await db.queryAll<{ title: string; created_at: Date }>`
      SELECT title, created_at FROM incidents ORDER BY created_at DESC LIMIT 5
    `;

    const recentDetections = await db.queryAll<{ detection_type: string; risk_level: string; created_at: Date }>`
      SELECT detection_type, risk_level, created_at FROM detection_history ORDER BY created_at DESC LIMIT 5
    `;

    const recentActivity = [
      ...recentIncidents.map(r => ({ type: "incident", description: `Incident reported: ${r.title}`, createdAt: r.created_at.toISOString() })),
      ...recentDetections.map(r => ({ type: "detection", description: `${r.detection_type} scan: ${r.risk_level}`, createdAt: r.created_at.toISOString() })),
    ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 10);

    return {
      totalIndicators: counts?.total_indicators ?? 0,
      totalIncidents: counts?.total_incidents ?? 0,
      totalEvidence: counts?.total_evidence ?? 0,
      totalDetections: counts?.total_detections ?? 0,
      topIndicators: topIndicators.map(t => ({ type: t.indicator_type, value: t.indicator_value, reportCount: t.report_count })),
      recentActivity,
    };
  }
);
