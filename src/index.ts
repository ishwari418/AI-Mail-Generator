import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { createOpenAIConfiguration } from "./config/openai.js";
import { buildEmailPrompt, buildRevisionPrompt } from "./prompts/emailPrompts.js";
import { generateEmail } from "./services/emailService.js";
import {
  EMAIL_TONES,
  type EmailDraft,
  type EmailTone,
} from "./types/email.js";
import { chooseOption, collectEmailInput } from "./utils/input.js";
import {
  copyEmailToClipboard,
  formatEmail,
  getRelativeEmailPath,
  saveEmail,
} from "./utils/fileUtils.js";

const readline = createInterface({ input: stdin, output: stdout });

function printWelcome(): void {
  console.log("========================================");
  console.log("          AI EMAIL WRITER");
  console.log("  A simple assistant for email drafts");
  console.log("========================================");
  console.log("Create and refine emails with the OpenAI Responses API.");
  console.log("Drafts are not sent automatically.\n");
}

function printDraft(draft: EmailDraft): void {
  console.log("\n---------- Generated email ----------");
  console.log(formatEmail(draft));
  console.log("-------------------------------------\n");
}

async function createDraft(): Promise<EmailDraft> {
  const emailInput = await collectEmailInput(readline);
  const configuration = createOpenAIConfiguration();

  console.log("\nGenerating your email. Please wait...");
  return generateEmail(
    configuration.client,
    configuration.model,
    buildEmailPrompt(emailInput),
  );
}

async function reviseDraft(
  previousDraft: EmailDraft,
  instructions: string,
): Promise<EmailDraft> {
  const configuration = createOpenAIConfiguration();
  console.log("\nUpdating your email. Please wait...");
  return generateEmail(
    configuration.client,
    configuration.model,
    buildRevisionPrompt(previousDraft, instructions),
  );
}

async function getRevisionInstructions(): Promise<string> {
  const action = await chooseOption(readline, "How should the email be improved?", [
    "Regenerate the email",
    "Make it shorter",
    "Make it more formal",
    "Make it friendlier",
    "Improve grammar",
    "Improve clarity",
    "Change the tone",
    "Enter custom instructions",
    "Back to email options",
  ] as const);

  switch (action) {
    case "Regenerate the email":
      return "Write a fresh version of this email while preserving its original meaning and facts.";
    case "Make it shorter":
      return "Make the email shorter and more concise without losing important information.";
    case "Make it more formal":
      return "Make the email more formal while keeping it clear and natural.";
    case "Make it friendlier":
      return "Make the email warmer and friendlier while remaining appropriate for the recipient.";
    case "Improve grammar":
      return "Correct grammar and spelling without changing the intended meaning.";
    case "Improve clarity":
      return "Improve the structure and clarity without changing the intended meaning.";
    case "Change the tone": {
      const tone: EmailTone = await chooseOption(
        readline,
        "Choose a new tone:",
        EMAIL_TONES,
      );
      return `Rewrite the email in a ${tone.toLowerCase()} tone.`;
    }
    case "Enter custom instructions": {
      const instructions = (await readline.question("Enter your instructions: ")).trim();
      if (!instructions) {
        console.log("No instructions entered; the draft was not changed.");
        return "";
      }
      return instructions;
    }
    case "Back to email options":
      return "";
  }
}

async function handleDraftActions(initialDraft: EmailDraft): Promise<boolean> {
  let draft = initialDraft;
  printDraft(draft);

  while (true) {
    const action = await chooseOption(readline, "What would you like to do?", [
      "Improve or regenerate this email",
      "Copy email to clipboard",
      "Save email to a text file",
      "Generate another email",
      "Return to main menu",
      "Exit",
    ] as const);

    if (action === "Improve or regenerate this email") {
      const instructions = await getRevisionInstructions();
      if (instructions) {
        try {
          draft = await reviseDraft(draft, instructions);
          printDraft(draft);
        } catch (error: unknown) {
          console.error(`\n${error instanceof Error ? error.message : "Could not update the email."}\n`);
        }
      }
      continue;
    }

    if (action === "Copy email to clipboard") {
      try {
        await copyEmailToClipboard(formatEmail(draft));
        console.log("Email copied to your clipboard.\n");
      } catch (error: unknown) {
        console.error(
          `Could not copy the email: ${error instanceof Error ? error.message : "Unknown clipboard error."}\n`,
        );
      }
      continue;
    }

    if (action === "Save email to a text file") {
      try {
        const filePath = await saveEmail(draft);
        console.log(`Email saved to ${getRelativeEmailPath(filePath)}\n`);
      } catch (error: unknown) {
        console.error(
          `Could not save the email: ${error instanceof Error ? error.message : "Unknown file error."}\n`,
        );
      }
      continue;
    }

    if (action === "Generate another email") {
      return true;
    }

    if (action === "Return to main menu") {
      return false;
    }

    console.log("Goodbye! Your email drafts remain on your device.\n");
    return false;
  }
}

async function main(): Promise<void> {
  printWelcome();

  while (true) {
    const action = await chooseOption(readline, "Main menu:", [
      "Create a new email",
      "Exit",
    ] as const);

    if (action === "Exit") {
      console.log("Goodbye!");
      return;
    }

    try {
      const draft = await createDraft();
      const createAnother = await handleDraftActions(draft);
      if (!createAnother) {
        console.log("Returned to the main menu.\n");
      }
    } catch (error: unknown) {
      console.error(
        `\n${error instanceof Error ? error.message : "An unexpected error occurred."}\n`,
      );
      console.log("Returning to the main menu.\n");
    }
  }
}

main()
  .catch((error: unknown) => {
    console.error(
      `Application error: ${error instanceof Error ? error.message : "An unexpected error occurred."}`,
    );
    process.exitCode = 1;
  })
  .finally(() => {
    readline.close();
  });
