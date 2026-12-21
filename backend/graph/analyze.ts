import { api } from "encore.dev/api";
import { db } from "../db";

interface AnalyzeRequest {
  indicatorType: string;
  indicatorValue: string;
}

interface GraphNode {
  id: string;
  label: string;
  type: string;
  reportCount?: number;
}

interface GraphEdge {
  source: string;
  target: string;
  label: string;
}

interface AnalyzeResponse {
  indicator: { type: string; value: string; reportCount: number; verified: boolean } | null;
  relatedIncidents: Array<{ id: number; title: string; createdAt: string }>;
  connectedIndicators: Array<{ type: string; value: string; reportCount: number }>;
  riskAssessment: string;
  graphData: { nodes: GraphNode[]; edges: GraphEdge[] };
}

// Analyzes an indicator value to find related incidents and connected fraud indicators.
export const analyzeIndicator = api<AnalyzeRequest, AnalyzeResponse>(
  { expose: true, method: "POST", path: "/graph/analyze" },
  async ({ indicatorType, indicatorValue }) => {
    const indicator = await db.queryRow<{
      id: number; indicator_type: string; indicator_value: string; report_count: number; verified: boolean;
    }>`
      SELECT id, indicator_type, indicator_value, report_count, verified
      FROM indicators
      WHERE indicator_type = ${indicatorType} AND indicator_value = ${indicatorValue}
    `;

    if (!indicator) {
      return {
        indicator: null,
        relatedIncidents: [],
        connectedIndicators: [],
        riskAssessment: "This indicator has not been reported before. It may be new or not yet documented.",
        graphData: { nodes: [], edges: [] },
      };
    }

    const relatedIncidents = await db.queryAll<{ id: number; title: string; created_at: Date }>`
      SELECT i.id, i.title, i.created_at
      FROM incidents i
      JOIN incident_indicators ii ON ii.incident_id = i.id
      WHERE ii.indicator_id = ${indicator.id}
      ORDER BY i.created_at DESC
      LIMIT 10
    `;

    const connectedIndicators = await db.queryAll<{ indicator_type: string; indicator_value: string; report_count: number }>`
      SELECT DISTINCT ind.indicator_type, ind.indicator_value, ind.report_count
      FROM indicators ind
      JOIN incident_indicators ii ON ii.indicator_id = ind.id
      WHERE ii.incident_id IN (
        SELECT incident_id FROM incident_indicators WHERE indicator_id = ${indicator.id}
      )
      AND ind.id != ${indicator.id}
      LIMIT 10
    `;

    const riskScore = Math.min(100, indicator.report_count * 15);
    const riskAssessment = riskScore >= 60
      ? `HIGH RISK: This ${indicatorType} has been reported ${indicator.report_count} times across multiple incidents.`
      : riskScore >= 30
        ? `MODERATE RISK: Reported ${indicator.report_count} time(s). Exercise caution.`
        : `LOW RISK: Only ${indicator.report_count} report(s). Treat with caution.`;

    const nodes: GraphNode[] = [
      { id: `main_${indicator.id}`, label: indicatorValue, type: indicatorType, reportCount: indicator.report_count },
      ...relatedIncidents.map(i => ({ id: `incident_${i.id}`, label: `Incident #${i.id}`, type: "incident" })),
      ...connectedIndicators.map((ci, idx) => ({ id: `connected_${idx}`, label: ci.indicator_value, type: ci.indicator_type, reportCount: ci.report_count })),
    ];

    const edges: GraphEdge[] = [
      ...relatedIncidents.map(i => ({ source: `main_${indicator.id}`, target: `incident_${i.id}`, label: "reported in" })),
      ...connectedIndicators.map((ci, idx) => ({ source: `main_${indicator.id}`, target: `connected_${idx}`, label: "co-occurs with" })),
    ];

    return {
      indicator: {
        type: indicator.indicator_type,
        value: indicator.indicator_value,
        reportCount: indicator.report_count,
        verified: indicator.verified,
      },
      relatedIncidents: relatedIncidents.map(i => ({ id: i.id, title: i.title, createdAt: i.created_at.toISOString() })),
      connectedIndicators: connectedIndicators.map(ci => ({ type: ci.indicator_type, value: ci.indicator_value, reportCount: ci.report_count })),
      riskAssessment,
      graphData: { nodes, edges },
    };
  }
);
