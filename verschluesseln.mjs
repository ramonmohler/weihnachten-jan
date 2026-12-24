// Macht aus index.quelle.html (lesbar, bleibt lokal) die verschlüsselte index.html (für GitHub).
// Aufruf:  node verschluesseln.mjs      und dann das Passwort eintippen.
import { readFileSync, writeFileSync } from 'node:fs';
import { webcrypto as c } from 'node:crypto';
import { createInterface } from 'node:readline/promises';

let pw = process.env.SEITEN_PASSWORT;
if (!pw) { const rl = createInterface({ input: process.stdin, output: process.stdout }); pw = await rl.question('Passwort: '); rl.close(); }
pw = pw.trim();
if (!pw) { console.error('Kein Passwort eingegeben.'); process.exit(1); }

const RUNDEN = 600000, b64 = b => Buffer.from(b).toString('base64');
const salz = c.getRandomValues(new Uint8Array(16)), iv = c.getRandomValues(new Uint8Array(12));
const basis = await c.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
const key = await c.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: salz, iterations: RUNDEN }, basis, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const daten = await c.subtle.encrypt({ name: 'AES-GCM', iv }, key, readFileSync(new URL('index.quelle.html', import.meta.url)));

const seite = readFileSync(new URL('tor.html', import.meta.url), 'utf8')
  .replace('/*PAKET*/', () => JSON.stringify({ r: RUNDEN, s: b64(salz), i: b64(iv), d: b64(daten) }));
writeFileSync(new URL('index.html', import.meta.url), seite);
console.log('index.html ist verschlüsselt und bereit zum Hochladen.');
