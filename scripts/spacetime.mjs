import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, relative, resolve } from 'node:path';
import project from '../spacetime.json' with { type: 'json' };
import { requireSpacetimeCli, runSpacetime } from './spacetime-cli.mjs';

async function filesIn(root) {
  const files = await readdir(root, { recursive: true, withFileTypes: true })
    .catch((error) => {
      if (error.code === 'ENOENT') return [];
      throw error;
    });

  return new Set(
    files.filter((entry) => entry.isFile())
      .map((entry) => relative(root, join(entry.parentPath, entry.name))),
  );
}

async function checkBindings() {
  const tracked = resolve(project.generate[0]['out-dir']);
  const generated = await mkdtemp(join(tmpdir(), 'spacetime-bindings-'));

  try {
    runSpacetime(['generate', '--out-dir', generated]);
    const [trackedFiles, generatedFiles] = await Promise.all([
      filesIn(tracked),
      filesIn(generated),
    ]);
    const paths = [...new Set([...trackedFiles, ...generatedFiles])].sort();
    const drift = [];
    for (const path of paths) {
      if (!trackedFiles.has(path)) {
        drift.push(`missing: ${path}`);
      } else if (!generatedFiles.has(path)) {
        drift.push(`unexpected: ${path}`);
      } else {
        const [current, fresh] = await Promise.all([
          readFile(join(tracked, path)),
          readFile(join(generated, path)),
        ]);
        if (!current.equals(fresh)) drift.push(`changed: ${path}`);
      }
    }

    if (drift.length > 0) {
      throw new Error([
        'Generated SpacetimeDB bindings are out of date.',
        ...drift.map((file) => `  ${file}`),
        'Run npm run generate and commit the updated bindings.',
      ].join('\n'));
    }
    console.log('SpacetimeDB bindings match the module.');
  } finally {
    await rm(generated, { recursive: true, force: true });
  }
}

try {
  requireSpacetimeCli();
  switch (process.argv[2]) {
    case 'generate':
      runSpacetime(['generate', '--yes']);
      break;
    case 'check-bindings':
      await checkBindings();
      break;
    case 'build':
      runSpacetime(['build', '--module-path', project['module-path']]);
      break;
    default:
      throw new Error('Use npm run generate, npm run bindings:check, or npm run build:module.');
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
