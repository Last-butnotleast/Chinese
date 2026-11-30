import { spawnSync } from 'node:child_process';
import modulePackage from '../spacetimedb/package.json' with { type: 'json' };

const expectedVersion = modulePackage.dependencies.spacetimedb;

export function requireSpacetimeCli() {
  const result = spawnSync('spacetime', ['--version'], { encoding: 'utf8' });
  if (result.error?.code === 'ENOENT') {
    throw new Error(
      `SpacetimeDB CLI ${expectedVersion} is required. Install the CLI from https://spacetimedb.com/install, then run spacetime version install ${expectedVersion} --use.`,
    );
  }
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(
      `Could not run spacetime --version. Install and select CLI ${expectedVersion} with spacetime version install ${expectedVersion} --use.`,
    );
  }

  const version = result.stdout.match(/spacetimedb tool version ([^;\s]+)/)?.[1];
  if (version !== expectedVersion) {
    throw new Error(
      `Expected SpacetimeDB CLI ${expectedVersion}, found ${version ?? 'an unknown version'}. Run spacetime version install ${expectedVersion} --use.`,
    );
  }
}

export function runSpacetime(args) {
  const result = spawnSync('spacetime', args, { stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`spacetime ${args[0]} failed (${result.signal ?? `exit ${result.status}`}).`);
  }
}
