import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

function fail(message) {
  console.error(`Telegram secret setup failed: ${message}`);
  process.exit(1);
}

function readValue(source, name) {
  const line = source
    .split(/\r?\n/)
    .map((item) => item.trim())
    .find((item) => item && !item.startsWith('#') && item.startsWith(`${name}=`));

  if (!line) return '';
  return line.slice(line.indexOf('=') + 1).trim().replace(/^(['"])(.*)\1$/, '$2');
}

let source;
try {
  source = await readFile('.env', 'utf8');
} catch {
  fail('.env is missing');
}

const botToken = readValue(source, 'TELEGRAM_BOT_TOKEN');
if (!botToken) fail('TELEGRAM_BOT_TOKEN is missing in .env');

let chatId = readValue(source, 'TELEGRAM_CHAT_ID');
if (!chatId) {
  try {
    const response = await fetch(`https://api.telegram.org/bot${botToken}/getUpdates`);
    const data = await response.json();
    const updates = Array.isArray(data.result) ? data.result : [];
    const latestChat = updates
      .map((update) => update?.message?.chat?.id ?? update?.channel_post?.chat?.id)
      .filter((id) => typeof id === 'number')
      .at(-1);

    if (latestChat === undefined) {
      fail('send /start to your Telegram bot, then run this command again');
    }
    chatId = String(latestChat);
  } catch {
    fail('could not find the Telegram chat; check the bot token and try again');
  }
}

const temporaryDirectory = await mkdtemp(join(tmpdir(), 'nfact-telegram-secrets-'));
const secretFile = join(temporaryDirectory, 'telegram.env');
const supabaseCli = fileURLToPath(
  new URL('../node_modules/supabase/dist/supabase.js', import.meta.url),
);

let uploadError = '';
try {
  await writeFile(
    secretFile,
    `TELEGRAM_BOT_TOKEN=${botToken}\nTELEGRAM_CHAT_ID=${chatId}\n`,
    { mode: 0o600 },
  );
  const result = spawnSync(
    process.execPath,
    [supabaseCli, 'secrets', 'set', '--env-file', secretFile],
    { stdio: 'inherit' },
  );
  if (result.error) uploadError = result.error.message;
  else if (result.status !== 0) uploadError = 'Supabase CLI could not upload the secrets';
} catch (error) {
  uploadError = error instanceof Error ? error.message : String(error);
} finally {
  await rm(temporaryDirectory, { recursive: true, force: true });
}

if (uploadError) fail(uploadError);
console.log('Telegram secrets uploaded to Supabase.');
