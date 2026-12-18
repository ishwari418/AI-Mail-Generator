import type { Interface } from "node:readline/promises";
import {
  EMAIL_CATEGORIES,
  EMAIL_TONES,
  type EmailCategory,
  type EmailInput,
  type EmailTone,
} from "../types/email.js";

async function askNonEmpty(
  readline: Interface,
  prompt: string,
): Promise<string> {
  while (true) {
    const answer = (await readline.question(prompt)).trim();
    if (answer.length > 0) {
      return answer;
    }
    console.log("Please enter a value; this field cannot be empty.");
  }
}

export async function chooseOption<T extends string>(
  readline: Interface,
  prompt: string,
  options: readonly T[],
): Promise<T> {
  console.log(`\n${prompt}`);
  options.forEach((option, index) => {
    console.log(`  ${index + 1}. ${option}`);
  });

  while (true) {
    const answer = (await readline.question("Choose a number: ")).trim();
    const selection = Number(answer);

    if (Number.isInteger(selection) && selection >= 1 && selection <= options.length) {
      const option = options[selection - 1];
      if (option !== undefined) {
        return option;
      }
    }

    console.log(`Enter a number from 1 to ${options.length}.`);
  }
}

async function askMultiline(
  readline: Interface,
  prompt: string,
): Promise<string> {
  console.log(`${prompt}\n(Press Enter on an empty line when finished.)`);
  const lines: string[] = [];

  while (true) {
    const line = await readline.question("> ");
    if (line.length === 0) {
      if (lines.some((item) => item.trim().length > 0)) {
        return lines.join("\n").trim();
      }
      console.log("Please enter at least one line.");
      continue;
    }
    lines.push(line);
  }
}

export async function collectEmailInput(
  readline: Interface,
): Promise<EmailInput> {
  console.log("\nLet's collect the details for your email.");
  const category: EmailCategory = await chooseOption(
    readline,
    "Select an email category:",
    EMAIL_CATEGORIES,
  );
  const recipient = await askNonEmpty(readline, "Who is the recipient? ");
  const purpose = await askNonEmpty(readline, "What is the purpose of the email? ");
  const requirements = await askMultiline(
    readline,
    "What should the email say? Add any important details.",
  );
  const tone: EmailTone = await chooseOption(
    readline,
    "Select a tone:",
    EMAIL_TONES,
  );
  const customInstructions = (
    await readline.question(
      "Any additional instructions? (Optional; press Enter to skip): ",
    )
  ).trim();

  return {
    recipient,
    purpose,
    requirements,
    category,
    tone,
    customInstructions,
  };
}
