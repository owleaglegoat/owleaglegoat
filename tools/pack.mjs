// Run from the portfolio folder with Node 22+. No dependencies or credentials on disk.
// node tools/pack.mjs            refresh the public bundle from the local source
// node tools/pack.mjs --restore  recover missing editable files in a new checkout
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { randomBytes, webcrypto } from 'node:crypto';
import { stdin, stdout } from 'node:process';
import { createInterface } from 'node:readline';

const htmlFile = '.private/index.html';
const codeFile = 'script.js';
const bundle = 'portfolio.sealed.js';
const prefix = 'const portfolioEnvelope = ';
const { subtle } = webcrypto;

async function readNumber() {
  if (!stdin.isTTY) {
    const lines = createInterface({ input: stdin });
    for await (const line of lines) return line.trim();
    throw new Error('Missing input');
  }
  stdout.write('Portfolio number (hidden): ');
  stdin.setRawMode(true);
  let value = '';
  try {
    for await (const chunk of stdin.iterator({ destroyOnReturn: false })) {
      for (const key of chunk.toString()) {
        if (key === '\x03') throw new Error('Cancelled');
        if (key === '\r' || key === '\n') return value;
        if (key === '\x7f' || key === '\b') value = value.slice(0, -1);
        if (/^[0-9]$/.test(key)) value += key;
      }
    }
  } finally {
    stdin.setRawMode(false);
    stdin.pause();
    stdout.write('\n');
  }
}

async function keyFor(number, salt, usage) {
  if (!/^\d{10}$/.test(number)) throw new Error('Expected ten digits');
  const material = await subtle.importKey('raw', Buffer.from(number), 'PBKDF2', false, ['deriveKey']);
  return subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 1200000 },
    material, { name: 'AES-GCM', length: 256 }, false, [usage]
  );
}

async function pack() {
  const html = await readFile(htmlFile, 'utf8');
  const code = await readFile(codeFile, 'utf8');
  if (!html.includes('id="projects"') || !code.includes('PROJECT_ORDER')) throw new Error('Missing portfolio source');
  const salt = randomBytes(16);
  const iv = randomBytes(12);
  const key = await keyFor(await readNumber(), salt, 'encrypt');
  const content = Buffer.from(JSON.stringify({ html, code }));
  const encrypted = await subtle.encrypt({ name: 'AES-GCM', iv }, key, content);
  const envelope = [salt, iv, Buffer.from(encrypted)].map(bytes => bytes.toString('base64'));
  await writeFile(bundle, prefix + JSON.stringify(envelope) + ';\n');
  console.log('Updated encrypted portfolio.');
}

async function restore() {
  if (existsSync(htmlFile) || existsSync(codeFile)) throw new Error('Existing source left untouched');
  const text = (await readFile(bundle, 'utf8')).trim();
  const [salt, iv, bytes] = JSON.parse(text.slice(prefix.length, -1)).map(s => Buffer.from(s, 'base64'));
  const key = await keyFor(await readNumber(), salt, 'decrypt');
  const plain = await subtle.decrypt({ name: 'AES-GCM', iv }, key, bytes);
  const { html, code } = JSON.parse(Buffer.from(plain).toString('utf8'));
  await mkdir('.private', { recursive: true });
  await writeFile(htmlFile, html, { flag: 'wx' });
  await writeFile(codeFile, code, { flag: 'wx' });
  console.log('Recovered local source files.');
}

if (process.argv[2] === '--restore') await restore();
else if (process.argv.length === 2) await pack();
else throw new Error('Run without arguments or use --restore');
