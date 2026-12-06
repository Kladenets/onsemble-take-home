import { spawnSync } from 'node:child_process';

const minimumNodeMajor = 24;
const nodeMajor = Number(process.versions.node.split('.')[0]);

if (nodeMajor < minimumNodeMajor) {
  console.error(`Node.js ${minimumNodeMajor} or newer is required; found ${process.versions.node}.`);
  process.exit(1);
}

function checkDocker(args, label, failureMessage) {
  const result = spawnSync('docker', args, {
    encoding: 'utf8',
    timeout: 10_000,
    windowsHide: true,
  });

  if (result.error || result.status !== 0) {
    console.error(failureMessage);
    if (result.stderr?.trim()) console.error(result.stderr.trim().split('\n')[0]);
    process.exit(1);
  }

  console.log(`${label}: ${result.stdout.trim()}`);
}

checkDocker(
  ['--version'],
  'Docker CLI',
  'Docker CLI was not found. Install a Docker-compatible runtime with the Docker CLI and Compose.',
);
checkDocker(
  ['compose', 'version'],
  'Docker Compose',
  'Docker Compose is unavailable. Install or enable the Compose plugin for your Docker-compatible runtime.',
);
checkDocker(
  ['info', '--format', '{{.ServerVersion}}'],
  'Docker engine',
  'The Docker engine is not running or is not accessible to this user. Start the engine and try again.',
);
