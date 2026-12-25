import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2);
execFileSync('cf', ['deploy', 'dist', ...args], { stdio: 'inherit' });
if (!args.includes('--dry-run')) {
  console.log('Published. Checking production with Lighthouse.');
  execFileSync('bun', ['run', 'audit:production'], { stdio: 'inherit' });
}
