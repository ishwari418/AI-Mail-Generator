# AI Email Writer

A beginner-friendly terminal application that creates and refines professional email drafts from everyday instructions. It uses TypeScript, Node.js, the official OpenAI SDK, and the OpenAI Responses API. It never sends email.

## Features

- Generate emails for 12 common categories, including academic, job application, leave, follow-up, complaint, and custom emails.
- Choose from seven tones: formal, professional, friendly, polite, persuasive, apologetic, or concise.
- Add free-form instructions such as "Use simple English" or "Keep it short."
- Regenerate a draft, change its tone, shorten it, or improve grammar and clarity.
- Receive structured subject, greeting, body, closing, and signature fields.
- Copy a draft to the system clipboard or save it as a local `.txt` file.
- Keep using the application to create multiple emails in one session.

## Architecture

The application separates terminal interaction from AI and file operations:

- `src/index.ts` coordinates the application menus and user flow.
- `src/config/openai.ts` loads environment variables and creates the OpenAI client.
- `src/services/emailService.ts` calls the Responses API and validates structured output.
- `src/prompts/emailPrompts.ts` builds the initial and revision prompts.
- `src/utils/input.ts` handles validated terminal input.
- `src/utils/fileUtils.ts` formats, copies, and saves drafts.
- `src/types/email.ts` defines the email categories, tones, and data types.

## Prerequisites

- Node.js 20 or later (npm is included with Node.js).
- An OpenAI API key with access to the configured model.
- Internet access when generating or revising an email.

Check your installation:

```text
node --version
npm --version
```

## Installation

From the project directory:

```text
npm install
```

The `dev` script runs TypeScript directly with `tsx`; no separate compilation step is needed for development.

## API key configuration

1. Open the provided `.env` file and enter your own API key after `OPENAI_API_KEY=`.
2. Optionally change `OPENAI_MODEL` to a model available to your account.

If `.env` is missing, copy `.env.example` to `.env` first.

Example `.env`:

```dotenv
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL=gpt-4.1-mini
```

Keep `.env` private. It is ignored by Git. Never paste your API key into source code, terminal prompts, or shared screenshots. The program checks for a missing key before making an API request and does not print it.

## Run the application

```text
npm run dev
```

Follow the numbered prompts to choose a category and tone, enter the recipient and email details, and review the generated draft. The message field accepts multiple lines; press Enter on a blank line to finish it.

## Example usage

1. Select **Academic email**.
2. Enter recipient: `Professor Lee`.
3. Enter purpose: `Request two days of leave`.
4. Enter the main message: `I am sick and need to rest. I will catch up on missed work.`
5. Select **Polite**.
6. Optionally add an instruction such as `Keep it concise and use simple English.`
7. Review the subject and email, then choose an improvement, copy, save, or create another draft.

The application asks the model not to make up missing facts. If a necessary detail is unknown, it should use a placeholder such as `[date]`.

## Project structure

```text
ai-email-writer/
├── generated-emails/       # Saved drafts; contents are ignored by Git
├── src/
│   ├── config/openai.ts
│   ├── prompts/emailPrompts.ts
│   ├── services/emailService.ts
│   ├── types/email.ts
│   ├── utils/fileUtils.ts
│   ├── utils/input.ts
│   └── index.ts
├── .env                    # Local API key; do not share
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json       # Created by npm install
└── tsconfig.json
```

## Validation and build

Check TypeScript types:

```text
npm run typecheck
```

Compile the project and run the compiled version:

```text
npm run build
npm start
```

To confirm the missing-key handling, temporarily leave `OPENAI_API_KEY` blank in `.env`, run `npm run dev`, choose **Create a new email**, and complete the prompts. The app should show a clear configuration message and return to the menu.

## Security and privacy

- API credentials are loaded from `.env` and are never included in prompts or output.
- API requests use `store: false`.
- Email drafts are not logged to files unless you choose **Save email to a text file**.
- Saved drafts are local under `generated-emails/`; Git ignores their contents by default.
- Clipboard access uses the operating system clipboard utility. On Linux, `xclip` or `xsel` must be installed.
- Review generated text before using it. Do not enter sensitive personal, medical, financial, or confidential information unless you are comfortable sharing it with the configured AI service.
- The app only drafts emails; it does not connect to mailboxes or send messages.

## Limitations

- Generating or revising drafts requires an active API key, model access, network connectivity, and available API quota.
- The model can produce incorrect or unsuitable text; review the draft before sending it yourself.
- Clipboard support depends on the operating system and its clipboard utility.
- This initial version is a single-user terminal application with no account system or database.
