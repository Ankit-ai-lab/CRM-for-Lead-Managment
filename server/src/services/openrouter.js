import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

const ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";
const MAX_TOKENS = 2500;

export const isConfigured = () => Boolean(env.openRouterKey);

/**
 * Ask the model for a JSON object that matches `schema` (structured output),
 * and return it parsed.
 */
export async function generateJson({ name, schema, system, prompt }) {
  if (!isConfigured()) throw new AppError("AI is not configured: set OPENROUTER_API_KEY", 503);

  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.openRouterKey}`,
      "Content-Type": "application/json",
      "X-Title": "Ankit CRM",
    },
    body: JSON.stringify({
      model: env.openRouterModel,
      max_tokens: MAX_TOKENS,
      reasoning: { effort: "low" }, // JSON extraction doesn't need long thinking; saves tokens
      messages: [
        { role: "system", content: system },
        { role: "user", content: prompt },
      ],
      response_format: {
        type: "json_schema",
        json_schema: { name, strict: true, schema },
      },
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error("OpenRouter error:", res.status, data?.error?.message);
    throw new AppError(`AI request failed: ${data?.error?.message || res.statusText}`, 502);
  }

  const choice = data.choices?.[0];
  try {
    return JSON.parse(choice.message.content);
  } catch {
    console.error("OpenRouter unparseable output, finish_reason:", choice?.finish_reason);
    throw new AppError("AI returned an unreadable response, please try again", 502);
  }
}
