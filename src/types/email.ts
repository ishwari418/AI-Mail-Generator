export const EMAIL_CATEGORIES = [
  "Professional email",
  "Academic email",
  "Job application email",
  "Internship request email",
  "Leave application",
  "Meeting request",
  "Follow-up email",
  "Thank-you email",
  "Complaint email",
  "Apology email",
  "Business inquiry",
  "Custom email",
] as const;

export const EMAIL_TONES = [
  "Formal",
  "Professional",
  "Friendly",
  "Polite",
  "Persuasive",
  "Apologetic",
  "Concise",
] as const;

export type EmailCategory = (typeof EMAIL_CATEGORIES)[number];
export type EmailTone = (typeof EMAIL_TONES)[number];

export interface EmailInput {
  recipient: string;
  purpose: string;
  requirements: string;
  category: EmailCategory;
  tone: EmailTone;
  customInstructions: string;
}

export interface EmailDraft {
  subject: string;
  greeting: string;
  body: string;
  closing: string;
  signature: string;
}
