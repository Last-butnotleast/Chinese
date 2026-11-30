import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import project from '../spacetime.json' with { type: 'json' };
import { requireSpacetimeCli } from './spacetime-cli.mjs';

const port = Number(process.env.SPACETIME_DEV_PORT ?? 3001);
const database = process.env.SPACETIME_DATABASE ?? project.database;
const dataDir = resolve(process.env.SPACETIME_DATA_DIR ?? '.spacetime/data');
const configPath = resolve(dataDir, 'cli.toml');
const host = `http://127.0.0.1:${port}`;
const processGroups = process.platform !== 'win32';
const children = [];
let stopping = false;

function start(args, env = process.env) {
  const child = spawn('spacetime', args, {
    stdio: 'inherit',
    detached: processGroups,
    env,
  });
  children.unshift(child);
  return new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('exit', (code, signal) => resolve({ code, signal }));
  });
}

function stopChildren(signal = 'SIGTERM') {
  stopping = true;
  for (const child of children) {
    if (!child.pid) continue;
    try {
      if (processGroups) process.kill(-child.pid, signal);
      else child.kill(signal);
    } catch (error) {
      if (error.code !== 'ESRCH') throw error;
    }
  }
}

async function waitForDatabase() {
  const deadline = Date.now() + 15_000;
  while (Date.now() < deadline) {
    const response = await fetch(`${host}/v1/ping`, {
      signal: AbortSignal.timeout(500),
    }).catch(() => null);
    if (response?.ok) return;
    await wait(150);
  }
  throw new Error(`SpacetimeDB did not become ready at ${host}`);
}

try {
  requireSpacetimeCli();
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('SPACETIME_DEV_PORT must be a valid TCP port.');
  }
  await mkdir(dataDir, { recursive: true });
  const args = ['--config-path', configPath];
  const alreadyRunning = await fetch(`${host}/v1/ping`, {
    signal: AbortSignal.timeout(500),
  }).catch(() => null);
  if (alreadyRunning?.ok) {
    throw new Error(`SpacetimeDB is already listening at ${host}. Set SPACETIME_DEV_PORT to use another port.`);
  }

  const server = start([
    ...args,
    'start',
    '--listen-addr', `127.0.0.1:${port}`,
    '--data-dir', dataDir,
    '--jwt-pub-key-path', resolve(dataDir, 'id_ecdsa.pub'),
    '--jwt-priv-key-path', resolve(dataDir, 'id_ecdsa'),
    '--non-interactive',
  ]);
  process.once('SIGINT', () => stopChildren('SIGINT'));
  process.once('SIGTERM', () => stopChildren());
  const serverStopped = server.then(({ code }) => {
    if (stopping) return { code: 0 };
    throw new Error(`SpacetimeDB stopped with exit code ${code}.`);
  });

  const ready = await Promise.race([waitForDatabase().then(() => true), serverStopped.then(() => false)]);
  if (ready) {
    const bindings = project.generate[0];
    const dev = start([
      ...args,
      'dev', database,
      '--no-config',
      '--server', host,
      '--module-path', project['module-path'],
      '--module-bindings-path', bindings['out-dir'],
      '--client-lang', bindings.language,
      '--run', project.dev.run,
      '--delete-data=never',
      '--yes',
    ], {
      ...process.env,
      VITE_SPACETIME_URL: `ws://127.0.0.1:${port}`,
      VITE_SPACETIME_DB: database,
    });
    const result = await Promise.race([dev, serverStopped]);
    process.exitCode = stopping ? 0 : (result.code ?? 1);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  stopChildren();
}
