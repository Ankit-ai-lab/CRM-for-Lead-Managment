import { Lead } from "../models/Lead.js";
import { Contact } from "../models/Contact.js";
import { Task } from "../models/Task.js";
import { LEAD_STAGES } from "../config/constants.js";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Leads grouped by stage: [{ stage, count, value }] in pipeline order. */
async function pipelineByStage(owner) {
  const rows = await Lead.aggregate([
    { $match: { owner } },
    { $group: { _id: "$status", count: { $sum: 1 }, value: { $sum: "$value" } } },
  ]);
  const byStage = Object.fromEntries(rows.map((r) => [r._id, r]));
  return LEAD_STAGES.map((stage) => ({
    stage,
    count: byStage[stage]?.count || 0,
    value: byStage[stage]?.value || 0,
  }));
}

/** Leads created and revenue won per month, for the last 6 months (UTC). */
async function sixMonthTrend(owner) {
  const now = new Date();
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1));
  const rows = await Lead.aggregate([
    { $match: { owner, createdAt: { $gte: start } } },
    {
      $group: {
        _id: { y: { $year: "$createdAt" }, m: { $month: "$createdAt" } },
        leads: { $sum: 1 },
        won: { $sum: { $cond: [{ $eq: ["$status", "Won"] }, "$value", 0] } },
      },
    },
  ]);
  const byKey = Object.fromEntries(rows.map((r) => [`${r._id.y}-${r._id.m - 1}`, r]));

  return Array.from({ length: 6 }, (_, i) => {
    const d = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + i, 1));
    const row = byKey[`${d.getUTCFullYear()}-${d.getUTCMonth()}`];
    return { month: MONTHS[d.getUTCMonth()], leads: row?.leads || 0, won: row?.won || 0 };
  });
}

/** Everything the dashboard needs, in one round trip. */
export async function overview(owner) {
  const [pipeline, trend, totalContacts, openTasks, recent] = await Promise.all([
    pipelineByStage(owner),
    sixMonthTrend(owner),
    Contact.countDocuments({ owner }),
    Task.countDocuments({ owner, status: { $ne: "Completed" } }),
    Lead.find({ owner }).sort({ updatedAt: -1 }).limit(6).select("name company status value updatedAt"),
  ]);

  const stage = Object.fromEntries(pipeline.map((p) => [p.stage, p]));
  const closed = stage.Won.count + stage.Lost.count;

  return {
    stats: {
      revenueWon: stage.Won.value,
      pipelineValue: pipeline.reduce((sum, p) => sum + p.value, 0),
      totalLeads: pipeline.reduce((sum, p) => sum + p.count, 0),
      totalContacts,
      openTasks,
      conversionRate: closed ? Math.round((stage.Won.count / closed) * 100) : 0,
    },
    pipeline,
    trend,
    recentLeads: recent.map((l) => ({
      id: l._id,
      name: l.name,
      company: l.company,
      status: l.status,
      value: l.value,
      updatedAt: l.updatedAt,
    })),
  };
}
