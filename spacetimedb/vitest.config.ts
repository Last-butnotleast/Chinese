import { spacetimedbModuleTestPlugin } from 'spacetimedb/server/test-utils/vitest';
import { defineConfig, type Plugin } from 'vitest/config';

export default defineConfig({
  plugins: [spacetimedbModuleTestPlugin() as unknown as Plugin],
  test: { environment: 'node' },
});
