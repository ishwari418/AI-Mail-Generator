import { randomUUID } from "node:crypto";
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { EmailDraft } from "../types/email.js";

export function formatEmail(draft: EmailDraft): string {
  return [
    `Subject: ${draft.subject}`,
    "",
    draft.greeting,
    "",
    draft.body,
    "",
    draft.closing,
    draft.signature,
  ].join("\n");
}

export async function saveEmail(draft: EmailDraft): Promise<string> {
  const outputDirectory = join(process.cwd(), "generated-emails");
  await mkdir(outputDirectory, { recursive: true });

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const filePath = join(
    outputDirectory,
    `email-${timestamp}-${randomUUID().slice(0, 8)}.txt`,
  );
  await writeFile(filePath, formatEmail(draft), {
    encoding: "utf8",
    flag: "wx",
  });
  return filePath;
}

function runClipboardCommand(
  command: string,
  args: string[],
  text: string,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      stdio: ["pipe", "ignore", "pipe"],
      windowsHide: true,
    });
    let errorOutput = "";

    child.stderr.setEncoding("utf8");
    child.stderr.on("data", (chunk: string) => {
      errorOutput += chunk;
    });
    child.on("error", (error: NodeJS.ErrnoException) => {
      reject(
        error.code === "ENOENT"
          ? new Error(`Clipboard utility "${command}" is not installed or available.`)
          : error,
      );
    });
    child.on("close", (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(
          new Error(
            errorOutput.trim() || `Clipboard utility "${command}" exited with code ${code}.`,
          ),
        );
      }
    });

    child.stdin.on("error", (error: NodeJS.ErrnoException) => {
      if (error.code !== "EPIPE") {
        reject(error);
      }
    });
    child.stdin.end(text, "utf8");
  });
}

export async function copyEmailToClipboard(text: string): Promise<void> {
  if (process.platform === "win32") {
    await runClipboardCommand(
      "powershell.exe",
      [
        "-NoProfile",
        "-NonInteractive",
        "-Command",
        "[Console]::In.ReadToEnd() | Set-Clipboard",
      ],
      text,
    );
    return;
  }

  if (process.platform === "darwin") {
    await runClipboardCommand("pbcopy", [], text);
    return;
  }

  try {
    await runClipboardCommand("xclip", ["-selection", "clipboard"], text);
  } catch (error: unknown) {
    if (!(error instanceof Error) || !error.message.includes("not installed or available")) {
      throw error;
    }
    await runClipboardCommand("xsel", ["--clipboard", "--input"], text);
  }
}

export function getRelativeEmailPath(filePath: string): string {
  return filePath.startsWith(process.cwd())
    ? filePath.slice(process.cwd().length + 1)
    : dirname(filePath);
}
