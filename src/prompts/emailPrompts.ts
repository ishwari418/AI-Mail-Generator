import type { EmailDraft, EmailInput } from "../types/email.js";

export function buildEmailPrompt(email: EmailInput): string {
  return [
    "Write one complete email draft using the user's details.",
    "Return only the structured email fields required by the response schema; do not add commentary.",
    "Use the requested category and tone. Keep the wording natural, clear, and appropriate for the recipient.",
    "Do not invent names, dates, events, promises, attachments, or other facts.",
    "When a detail needed for the email is missing, use a short square-bracket placeholder instead of guessing.",
    "The signature must be a placeholder such as [Your Name], unless the user supplied a name.",
    "",
    `Category: ${email.category}`,
    `Recipient: ${email.recipient}`,
    `Purpose: ${email.purpose}`,
    `Requirements and main message:\n${email.requirements}`,
    `Tone: ${email.tone}`,
    `Additional instructions: ${email.customInstructions || "None"}`,
  ].join("\n");
}

export function buildRevisionPrompt(
  previousDraft: EmailDraft,
  instructions: string,
): string {
  return [
    "Revise the existing email draft according to the user's new instructions.",
    "Return a complete replacement email in the required structured fields, with no commentary.",
    "Preserve the original meaning and factual details unless the instructions explicitly change them.",
    "Do not invent names, dates, events, promises, or attachments. Keep placeholders for unknown details.",
    `User's revision instructions: ${instructions}`,
    "",
    "Existing draft:",
    `Subject: ${previousDraft.subject}`,
    `Greeting: ${previousDraft.greeting}`,
    `Body:\n${previousDraft.body}`,
    `Closing: ${previousDraft.closing}`,
    `Signature: ${previousDraft.signature}`,
  ].join("\n");
}
