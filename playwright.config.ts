import { defineConfig } from '@playwright/test';
import { resolve } from 'node:path';

const webPort = 5317;
const databasePort = 3317;

export default defineConfig({
  testDir: './tests/e2e',
  workers: 1,
  use: { baseURL: `http://127.0.0.1:${webPort}`, browserName: 'chromium' },
  webServer: {
    command: 'npm run dev',
    url: `http://127.0.0.1:${webPort}`,
    reuseExistingServer: false,
    timeout: 60_000,
    gracefulShutdown: { signal: 'SIGTERM', timeout: 5_000 },
    env: {
      SPACETIME_DATABASE: 'spacetime-starter-test',
      SPACETIME_DATA_DIR: resolve('.spacetime', 'test', String(Date.now()), 'data'),
      SPACETIME_DEV_PORT: String(databasePort),
      VITE_PORT: String(webPort),
      VITE_AUTH_MODE: 'dev',
    },
  },
});
