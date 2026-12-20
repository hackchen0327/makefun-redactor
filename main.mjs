import { existsSync, readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';

// Order matters: keys first, then emails, then 16-digit card sequences.
const scrub = (s) => s
  .replace(/(?:sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g, '[KEY]')
  .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[EMAIL]')
  .replace(/\b(?:\d{4}[- ]?){3}\d{4}\b/g, '[CARD]');

if (existsSync('/input')) {
  const files = readdirSync('/input').filter((f) => f.endsWith('.in'));
  if (files.length) {
    mkdirSync('/output', { recursive: true });
    for (const f of files) {
      writeFileSync('/output/' + f.slice(0, -3) + '.out', scrub(readFileSync('/input/' + f, 'utf8')));
    }
    process.exit(0);
  }
}

let data = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (c) => (data += c));
process.stdin.on('end', () => process.stdout.write(scrub(data)));
