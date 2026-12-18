import {
  APIConnectionError,
  APIError,
  AuthenticationError,
  RateLimitError,
} from "openai";
import type OpenAI from "openai";
import type { EmailDraft } from "../types/email.js";

const EMAIL_RESPONSE_FORMAT = {
  type: "json_schema",
  name: "email_draft",
  strict: true,
  schema: {
    type: "object",
    properties: {
      subject: { type: "string" },
      greeting: { type: "string" },
      body: { type: "string" },
      closing: { type: "string" },
      signature: { type: "string" },
    },
    required: ["subject", "greeting", "body", "closing", "signature"],
    additionalProperties: false,
  },
} as const;

function parseEmailDraft(output: string): EmailDraft {
  let parsed: unknown;

  try {
    parsed = JSON.parse(output);
  } catch {
    throw new Error("The AI returned an unreadable email. Please try again.");
  }

  if (typeof parsed !== "object" || parsed === null) {
    throw new Error("The AI response did not contain a valid email draft.");
  }

  const record = parsed as Record<string, unknown>;
  function readField(field: keyof EmailDraft): string {
    const value = record[field];
    if (typeof value !== "string" || value.trim().length === 0) {
      throw new Error("The AI response was missing part of the email. Please try again.");
    }
    return value.trim();
  }

  return {
    subject: readField("subject"),
    greeting: readField("greeting"),
    body: readField("body"),
    closing: readField("closing"),
    signature: readField("signature"),
  };
}

function explainAPIError(error: unknown): Error {
  if (error instanceof AuthenticationError) {
    return new Error(
      "OpenAI rejected the API key. Check that OPENAI_API_KEY in .env is correct and active.",
    );
  }

  if (error instanceof RateLimitError) {
    if (error.code === "insufficient_quota") {
      return new Error(
        "Your OpenAI account has insufficient API quota. Check your billing and usage limits.",
      );
    }
    return new Error("OpenAI rate limit reached. Wait a moment, then try again.");
  }

  if (error instanceof APIConnectionError) {
    return new Error("Could not connect to OpenAI. Check your internet connection and try again.");
  }

  if (error instanceof APIError) {
    return new Error(
      `OpenAI request failed${error.status ? ` (HTTP ${error.status})` : ""}. Please try again.`,
    );
  }

  return error instanceof Error
    ? error
    : new Error("An unexpected error occurred while generating the email.");
}

export async function generateEmail(
  client: OpenAI,
  model: string,
  prompt: string,
): Promise<EmailDraft> {
  try {
    const response = await client.responses.create({
      model,
      input: prompt,
      store: false,
      text: {
        format: EMAIL_RESPONSE_FORMAT,
      },
    });

    if (!response.output_text.trim()) {
      throw new Error("The AI returned an empty response. Please try again.");
    }

    return parseEmailDraft(response.output_text);
  } catch (error: unknown) {
    throw explainAPIError(error);
  }
}
