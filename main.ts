// Log secret redactor entrypoint: masks API keys, emails and card numbers.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

const KEY_RE = /(?:sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g;
const MAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const CARD_RE = /\b(?:\d{4}[- ]?){3}\d{4}\b/g;

function sanitize(text: string): string {
  return text.replace(KEY_RE, '[KEY]').replace(MAIL_RE, '[EMAIL]').replace(CARD_RE, '[CARD]');
}

const inputDir = '/input';
const outputDir = '/output';
const batch = existsSync(inputDir)
  ? readdirSync(inputDir).filter((name) => name.endsWith('.in'))
  : [];

if (batch.length > 0) {
  mkdirSync(outputDir, { recursive: true });
  for (const name of batch) {
    const raw = readFileSync(`${inputDir}/${name}`, 'utf8');
    writeFileSync(`${outputDir}/${name.replace(/\.in$/, '.out')}`, sanitize(raw));
  }
} else {
  const chunks: Buffer[] = [];
  process.stdin.on('data', (chunk: Buffer) => chunks.push(chunk));
  process.stdin.on('end', () => {
    process.stdout.write(sanitize(Buffer.concat(chunks).toString('utf8')));
  });
}
