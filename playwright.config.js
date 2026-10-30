import { defineConfig, devices } from '@playwright/test';

const puerto = 4173;

export default defineConfig({
  testDir: './e2e',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: `http://localhost:${puerto}`,
    viewport: { width: 390, height: 844 },
  },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
  // Sirve web/ en local; si ya hay un servidor en el puerto, lo reutiliza.
  webServer: {
    command: `python -m http.server ${puerto} --directory web`,
    url: `http://localhost:${puerto}`,
    reuseExistingServer: true,
  },
});
