type ClaudeJsonArgs = {
  systemPrompt: string;
  userPrompt: string;
  temperature?: number;
  maxTokens?: number;
};

type ClaudeTextBlock = {
  type: "text";
  text: string;
};

type ClaudeResponse = {
  content?: ClaudeTextBlock[];
};

let gatewayUnavailableUntil = 0;

export async function callClaudeJson({
  systemPrompt,
  userPrompt,
  temperature = 0.2,
  maxTokens = 900
}: ClaudeJsonArgs): Promise<string> {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    return callGatewayJson({
      systemPrompt,
      userPrompt,
      temperature,
      maxTokens
    });
  }

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01"
    },
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL || "claude-3-5-sonnet-20241022",
      max_tokens: maxTokens,
      temperature,
      system: systemPrompt,
      messages: [
        {
          role: "user",
          content: userPrompt
        }
      ]
    })
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Anthropic API error ${response.status}: ${body}`);
  }

  const data = (await response.json()) as ClaudeResponse;
  const text = data.content
    ?.filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("")
    .trim();

  if (!text) {
    throw new Error("Anthropic API returned an empty response.");
  }

  return text;
}

async function callGatewayJson({
  systemPrompt,
  userPrompt,
  temperature,
  maxTokens
}: Required<ClaudeJsonArgs>) {
  if (Date.now() < gatewayUnavailableUntil) {
    throw new Error("AI Gateway is temporarily unavailable.");
  }

  try {
    const result = await generateText({
      model:
        process.env.AI_GATEWAY_MODEL || "anthropic/claude-haiku-4.5",
      system: systemPrompt,
      prompt: userPrompt,
      temperature,
      maxOutputTokens: maxTokens,
      maxRetries: 0,
      timeout: 15_000,
      providerOptions: {
        gateway: {
          tags: [
            "feature:mock-interview",
            `env:${process.env.VERCEL_ENV || "local"}`
          ]
        }
      }
    });

    const text = result.text.trim();

    if (!text) {
      throw new Error("AI Gateway returned an empty response.");
    }

    return text;
  } catch (error) {
    const statusCode = getStatusCode(error);

    if (statusCode === 402 || statusCode === 403 || statusCode === 429) {
      gatewayUnavailableUntil = Date.now() + 5 * 60 * 1000;
    }

    throw new Error(
      statusCode
        ? `AI Gateway request failed with status ${statusCode}.`
        : "AI Gateway request failed."
    );
  }
}

function getStatusCode(error: unknown) {
  if (!error || typeof error !== "object" || !("statusCode" in error)) {
    return null;
  }

  const statusCode = (error as { statusCode?: unknown }).statusCode;
  return typeof statusCode === "number" ? statusCode : null;
}

export function stripJsonFences(raw: string): string {
  return raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

export function parseStrictJson<T>(raw: string): T | null {
  try {
    return JSON.parse(stripJsonFences(raw)) as T;
  } catch {
    return null;
  }
}
import { generateText } from "ai";
