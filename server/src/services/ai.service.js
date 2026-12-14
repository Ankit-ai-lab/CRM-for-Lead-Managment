import { env } from "../config/env.js";
import { Lead } from "../models/Lead.js";
import { Note } from "../models/Note.js";
import { PRIORITIES } from "../config/constants.js";
import { findOwned } from "../utils/ownership.js";
import { generateJson, isConfigured } from "./openrouter.js";
import { overview } from "./analytics.service.js";

const SYSTEM = "You are a senior B2B sales assistant inside a CRM. Be specific, concise and practical.";

const describeLead = (l) =>
  [
    `Name: ${l.name}`,
    `Company: ${l.company || "unknown"}`,
    `Stage: ${l.status}`,
    `Priority: ${l.priority}`,
    `Source: ${l.source}`,
    `Deal value (USD): ${l.value}`,
    `Created: ${l.createdAt.toISOString().slice(0, 10)}`,
    `Last updated: ${l.updatedAt.toISOString().slice(0, 10)}`,
    `Notes: ${l.notes || "none"}`,
  ].join("\n");

export function status() {
  return { configured: isConfigured(), model: env.openRouterModel };
}

/** Summary, 0–100 risk score, suggested priority and next best action. Saved on the lead. */
export async function leadSummary(owner, leadId) {
  const lead = await findOwned(Lead, leadId, owner, "Lead");
  const notes = await Note.find({ owner, lead: lead._id }).sort({ createdAt: -1 }).limit(10);

  const result = await generateJson({
    name: "lead_summary",
    system: SYSTEM,
    schema: {
      type: "object",
      properties: {
        summary: { type: "string", description: "2-3 sentence summary of the opportunity" },
        riskScore: { type: "integer", minimum: 0, maximum: 100, description: "0 = safe, 100 = very likely to be lost" },
        suggestedPriority: { type: "string", enum: PRIORITIES },
        nextBestAction: { type: "string", description: "One concrete next step" },
      },
      required: ["summary", "riskScore", "suggestedPriority", "nextBestAction"],
      additionalProperties: false,
    },
    prompt: `Analyze this lead.\n\n${describeLead(lead)}\n\nRecent notes:\n${
      notes.map((n) => `- ${n.content}`).join("\n") || "none"
    }`,
  });

  lead.aiSummary = result.summary;
  lead.aiRiskScore = Math.min(100, Math.max(0, Math.round(result.riskScore)));
  await lead.save();

  return { ...result, riskScore: lead.aiRiskScore };
}

/** Professional email draft (subject + body) for a lead. */
export async function generateEmail(owner, user, { leadId, purpose = "Follow-up", tone = "Friendly & professional" }) {
  const lead = await findOwned(Lead, leadId, owner, "Lead");

  return generateJson({
    name: "sales_email",
    system: SYSTEM,
    schema: {
      type: "object",
      properties: {
        subject: { type: "string" },
        body: { type: "string", description: "Plain-text email body with greeting and sign-off" },
      },
      required: ["subject", "body"],
      additionalProperties: false,
    },
    prompt: [
      `Write a sales email. Purpose: ${purpose}. Tone: ${tone}.`,
      `Keep it under 150 words. Use plain text, no placeholders like [Name].`,
      `Sign off as ${user.name}${user.company ? `, ${user.company}` : ""}.`,
      ``,
      `Recipient lead:`,
      describeLead(lead),
    ].join("\n"),
  });
}

/** Pipeline health score, headline, observations and recommendations. */
export async function salesInsights(owner) {
  const [data, openDeals] = await Promise.all([
    overview(owner),
    Lead.find({ owner, status: { $nin: ["Won", "Lost"] } }).sort({ value: -1 }).limit(15),
  ]);

  return generateJson({
    name: "sales_insights",
    system: SYSTEM,
    schema: {
      type: "object",
      properties: {
        healthScore: { type: "integer", minimum: 0, maximum: 100 },
        headline: { type: "string", description: "One-sentence verdict on the pipeline" },
        insights: { type: "array", items: { type: "string" }, description: "3-4 data-driven observations" },
        recommendations: { type: "array", items: { type: "string" }, description: "3 prioritized actions" },
      },
      required: ["healthScore", "headline", "insights", "recommendations"],
      additionalProperties: false,
    },
    prompt: [
      `Analyze this sales pipeline. Base every observation on the numbers given.`,
      ``,
      `Stats: ${JSON.stringify(data.stats)}`,
      `Pipeline by stage: ${JSON.stringify(data.pipeline)}`,
      `Monthly trend (leads created, revenue won): ${JSON.stringify(data.trend)}`,
      `Top open deals:`,
      ...openDeals.map(
        (l) =>
          `- ${l.name} (${l.company}) · ${l.status} · ${l.priority} · ${l.source} · $${l.value} · last updated ${l.updatedAt
            .toISOString()
            .slice(0, 10)}`
      ),
    ].join("\n"),
  });
}
