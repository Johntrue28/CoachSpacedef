import { existsSync } from 'node:fs';

import { defineConfig, devices } from '@playwright/test';

// In the Claude cloud environment a Chromium is preinstalled here; in CI Playwright installs its own.
const preinstalled = '/opt/pw-browsers/chromium';

/**
 * End-to-end tests on the web build with example data. The build must exist (npm run build:web);
 * the tests serve it themselves.
 */
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 30_000,
  fullyParallel: true,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: 'http://localhost:4173',
    ...devices['Pixel 7'],
    locale: 'en-GB',
    trace: 'off',
    launchOptions: existsSync(preinstalled) ? { executablePath: preinstalled } : {},
  },
  webServer: {
    // The web build uses Expo's server output (so links with variable parts work when hosted); expo serve runs it.
    command: 'npx expo serve --port 4173',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
  },
});
