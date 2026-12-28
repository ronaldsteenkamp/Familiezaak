import { defineConfig } from '@playwright/test';

const scherm = (width: number, height: number) => ({
  viewport: { width, height }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, launchOptions: { executablePath: process.env.PW_CHROMIUM_PAD },
});
export default defineConfig({
  testDir: 'e2e',
  timeout: 45_000,
  fullyParallel: true,
  workers: 4,
  reporter: 'line',
  // De offline-test zet de service worker zelf aan.
  use: { baseURL: 'http://localhost:4190', serviceWorkers: 'block' },
  projects: [{ name: '360x740', use: scherm(360, 740) }, { name: '390x844', use: scherm(390, 844) }],
  webServer: { command: 'npx vite build --logLevel error && npx vite preview --port 4190 --strictPort', port: 4190, reuseExistingServer: false },
});
