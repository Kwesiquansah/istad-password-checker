import { spawn } from 'node:child_process';

const commands = [
  ['API server', ['server/index.js']],
  ['Vite frontend', ['node_modules/vite/bin/vite.js', '--host', '0.0.0.0']],
];

const children = [];
let shuttingDown = false;

function shutdown(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    if (!child.killed) child.kill('SIGTERM');
  }
  process.exitCode = exitCode;
}

for (const [label, args] of commands) {
  const child = spawn(process.execPath, args, {
    cwd: process.cwd(),
    stdio: 'inherit',
    env: process.env,
  });
  children.push(child);

  child.on('error', (error) => {
    console.error(`Could not start ${label}:`, error.message);
    shutdown(1);
  });

  child.on('exit', (code) => {
    if (!shuttingDown) {
      console.error(`${label} stopped.`);
      shutdown(code || 1);
    }
  });
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
