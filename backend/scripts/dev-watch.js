#!/usr/bin/env node
/**
 * Development watcher for the NestJS backend.
 *
 * `nest start --watch` relies on native file system events. Those events do
 * not cross a Docker bind mount on Windows, so the TypeScript watch program
 * never sees a change that was made on the host. This wrapper polls the
 * source tree instead and restarts the application when a file changes, which
 * makes hot reload work identically in the container and on the host.
 *
 * The Nest CLI and the application it starts are run in their own process
 * group, so a restart always terminates the previous process tree.
 *
 * Usage: node scripts/dev-watch.js
 */
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const NEST_CLI = path.join(ROOT, 'node_modules', '@nestjs', 'cli', 'bin', 'nest.js');
const WATCHED_DIRECTORIES = [path.join(ROOT, 'src'), path.join(ROOT, 'prisma')];
const WATCHED_EXTENSIONS = ['.ts', '.js', '.json', '.prisma', '.sql'];
const POLL_INTERVAL_MS = 1000;
const RESTART_DEBOUNCE_MS = 300;
const SHUTDOWN_GRACE_MS = 5000;

const IGNORED_PATTERNS = [/\.spec\.ts$/, /node_modules/, /[\\/]dist[\\/]/];

function isIgnored(filePath) {
  return IGNORED_PATTERNS.some((pattern) => pattern.test(filePath));
}

function takeSnapshot() {
  const snapshot = new Map();
  for (const directory of WATCHED_DIRECTORIES) {
    if (!fs.existsSync(directory)) continue;
    const pending = [directory];
    while (pending.length > 0) {
      const current = pending.pop();
      let entries;
      try {
        entries = fs.readdirSync(current, { withFileTypes: true });
      } catch {
        continue;
      }
      for (const entry of entries) {
        const fullPath = path.join(current, entry.name);
        if (isIgnored(fullPath)) continue;
        if (entry.isDirectory()) {
          pending.push(fullPath);
          continue;
        }
        if (!WATCHED_EXTENSIONS.includes(path.extname(entry.name))) continue;
        try {
          snapshot.set(fullPath, fs.statSync(fullPath).mtimeMs);
        } catch {
          // The file disappeared between the listing and the stat.
        }
      }
    }
  }
  return snapshot;
}

function hasChanged(previous, current) {
  if (previous.size !== current.size) return true;
  for (const [filePath, modifiedAt] of current) {
    if (previous.get(filePath) !== modifiedAt) return true;
  }
  return false;
}

let currentProcess = null;

function killProcessTree(proc, signal) {
  try {
    // Negative pid addresses the whole process group, which also stops the
    // application process that the Nest CLI started.
    process.kill(-proc.pid, signal);
  } catch {
    try {
      proc.kill(signal);
    } catch {
      // The process is already gone.
    }
  }
}

function startApplication() {
  const proc = spawn(process.execPath, [NEST_CLI, 'start'], {
    cwd: ROOT,
    stdio: 'inherit',
    detached: true,
    env: { ...process.env, NODE_ENV: process.env.NODE_ENV ?? 'development' },
  });

  const state = { proc, intentional: false };
  currentProcess = state;

  proc.on('exit', (code, signal) => {
    if (state.intentional) return;
    console.error(
      `[dev-watch] application exited unexpectedly (code ${code}, signal ${signal})`,
    );
    process.exit(code ?? 1);
  });

  return state;
}

async function stopApplication() {
  const state = currentProcess;
  if (!state || state.proc.exitCode !== null) return;
  state.intentional = true;
  await new Promise((resolve) => {
    state.proc.once('exit', resolve);
    killProcessTree(state.proc, 'SIGTERM');
    setTimeout(() => killProcessTree(state.proc, 'SIGKILL'), SHUTDOWN_GRACE_MS).unref();
  });
  currentProcess = null;
}

let restarting = false;

async function restartApplication() {
  if (restarting) return;
  restarting = true;
  console.log('[dev-watch] change detected, restarting the application...');
  await stopApplication();
  startApplication();
  restarting = false;
}

let snapshot = takeSnapshot();

const timer = setInterval(async () => {
  const current = takeSnapshot();
  if (!hasChanged(snapshot, current)) return;
  snapshot = current;
  await new Promise((resolve) => setTimeout(resolve, RESTART_DEBOUNCE_MS));
  await restartApplication();
}, POLL_INTERVAL_MS);

async function shutdown() {
  clearInterval(timer);
  await stopApplication();
  process.exit(0);
}

process.on('SIGINT', () => void shutdown());
process.on('SIGTERM', () => void shutdown());

console.log(
  `[dev-watch] watching ${WATCHED_DIRECTORIES.map((d) => path.relative(ROOT, d)).join(', ')}`,
);
startApplication();
