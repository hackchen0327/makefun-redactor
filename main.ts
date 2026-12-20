// Log secret redactor: masks API tokens, emails and card numbers in order.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";

const TOKEN_RE = /(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g;
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const CARD_RE = /\b(?:\d{4}[- ]?){3}\d{4}\b/g;

export function redact(text: string): string {
  // Fast path: nothing that could match any of the three patterns.
  if (!/[@_\d]/.test(text)) return text;
  let out = text.replace(TOKEN_RE, "[KEY]");
  out = out.replace(EMAIL_RE, "[EMAIL]");
  out = out.replace(CARD_RE, "[CARD]");
  return out;
}

function runFiles(): boolean {
  if (!existsSync("/input")) return false;
  const names = readdirSync("/input").filter((n) => n.endsWith(".in"));
  if (names.length === 0) return false;
  mkdirSync("/output", { recursive: true });
  for (const name of names) {
    const raw = readFileSync(`/input/${name}`, "utf8");
    const target = `/output/${name.slice(0, -3)}.out`;
    writeFileSync(target, redact(raw));
  }
  return true;
}

async function runStdin(): Promise<void> {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) {
    chunks.push(chunk as Buffer);
  }
  const raw = Buffer.concat(chunks).toString("utf8");
  process.stdout.write(redact(raw));
}

if (!runFiles()) {
  await runStdin();
}
