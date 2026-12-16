import { defineConfig, devices } from '@playwright/test';

const reuseExistingServer = process.env.PW_REUSE_SERVER === 'true';
const backendPort = reuseExistingServer ? 5000 : Number(process.env.E2E_BACKEND_PORT || 5050);
const frontendPort = reuseExistingServer ? 5173 : Number(process.env.E2E_FRONTEND_PORT || 5174);
const frontendUrl = `http://localhost:${frontendPort}`;
const backendUrl = `http://localhost:${backendPort}`;

export default defineConfig({
  testDir: './tests',
  timeout: 30 * 1000,
  expect: {
    timeout: 10000
  },

  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: frontendUrl,
    trace: 'on-first-retry',
    headless: true
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] }
    }
  ],
  webServer: [
    {
      command: 'npm run build && npm run start',
      cwd: '../backend',
      url: `${backendUrl}/api/health`,
      reuseExistingServer,
      timeout: 60 * 1000,
      env: {
        NODE_ENV: 'test',
        PORT: String(backendPort),
        CORS_ORIGIN: frontendUrl
      }
    },
    {
      command: `npm run dev -- --port ${frontendPort} --strictPort`,
      url: frontendUrl,
      reuseExistingServer,
      timeout: 60 * 1000,
      env: {
        VITE_API_TARGET: backendUrl
      }
    }
  ]
});
